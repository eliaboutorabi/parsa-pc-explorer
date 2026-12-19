import React, { useRef, useMemo, useCallback, useEffect, useLayoutEffect, useState, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  Environment,
  ContactShadows,
  Html,
  useGLTF,
  useEnvironment,
  Grid,
} from '@react-three/drei';
import * as THREE from 'three';
import { Maximize, Minus, Plus } from 'lucide-react';
import ViewerLoading from './ViewerLoading';
import { partName } from './PartReference';
import { PC_PARTS, SUBPART_DETAILS } from '../data/pcEducationData';

const MODEL_FILE = './parsa_gaming_pc.glb?v=27';
const LIGHTING_FILE = './environments/potsdamer-platz.hdr';

export function clearFailedAsset(error) {
  const message = error?.message || '';
  if (message.includes(MODEL_FILE)) useGLTF.clear(MODEL_FILE);
  if (message.includes(LIGHTING_FILE)) useEnvironment.clear({ files: LIGHTING_FILE });
}

const GROUP_TO_PART_ID = Object.fromEntries(
  PC_PARTS.map((p) => [p.groupName, p.id])
);

// Pick a physical surface for each callout, including a single fan, RAM stick
// and cable plug where the centre of the entire group would fall in empty air.
const LOCATION_MESH = {
  case: 'Case_Front_Logo_Awest',
  motherboard: 'MB_PCB_Gigabyte_H610MK',
  cpu: 'CPU_IHS_Top_Surface',
  cpu_cooler: 'Cooler_Top_Plate_Brushed_Alu',
  ram: 'RAM_Stick_Crucial_DDR4_SlotB1_Green_PCB',
  gpu: 'GPU_Side_Branding_Fascia',
  ssd: 'SSD_Exascend_EssentialX_256GB_Body',
  psu: 'PSU_ASRock_PRO850B_Chassis',
  case_fans: 'Fan_Front_Top_Awest120_Hub_Sticker_Front',
  cables: 'Cable_SATA_Data_SSD_Plug',
};

const DEFAULT_CAMERA = {
  pos: [0.64, 0.36, 0.75],
  target: [0.0, 0.23, 0.0],
};

const EXPLODED_CAMERA = {
  pos: new THREE.Vector3(1, 0.52, 1.26),
  target: new THREE.Vector3(0.02, 0.256, 0.12),
};

const SOCKET_CAMERA = {
  pos: [0.04, 0.34, 0.22],
  target: [-0.088, 0.312, -0.055],
};

const GRID_CAMERA = {
  pos: [0.0, 0.56, 1.48],
  target: [0.0, 0.19, 0.0],
};

/**
 * Top-level group offsets during full-PC explosion.
 * Coordinate system in glTF Y-up space:
 *   +X = Front of case, -X = Rear of case
 *   +Y = Top of case,   -Y = Bottom of case
 *   +Z = Out of motherboard toward left tempered glass door
 *   -Z = Behind motherboard toward right steel side panel
 */
const EXPLODE_GROUP_OFFSETS = {
  '01_Case_Awest_AV201_Group': [0, 0, 0],
  '02_Cooling_Case_Fans_Group': [0, 0, 0],
  '03_Motherboard_Gigabyte_H610MK_Group': [0, 0.01, 0.10],
  '04_CPU_Intel_i5_12400F_Group': [0, 0.02, 0.25],
  '05_CPU_Cooler_Awest_GTAV904_Group': [0, 0.04, 0.44],
  '06_RAM_Crucial_32GB_DDR4_Group': [0.04, 0.04, 0.28],
  '07_GPU_Gigabyte_RTX5060Ti_Group': [0, -0.05, 0.34],
  '08_Storage_Exascend_SSD_256GB_Group': [0.16, 0.02, 0.22],
  '09_PSU_ASRock_PRO850B_Group': [-0.08, -0.14, 0.18],
  '10_Cables_And_Wiring_Group': [0.04, -0.02, -0.18],
};

/**
 * Offsets for the individual panels, fans, socket latches, and other details
 * that separate within their top-level groups.
 */
function getSubNodeExplodeOffset(name) {
  if (!name) return null;

  // 1. Case panels, dust filters, feet, PCIe covers & standoffs
  if (name === 'Case_Right_Steel_Side_Panel') return [0, 0, -0.28];
  if (name.startsWith('Case_Rear_Thumbscrew_')) return [-0.08, 0, -0.34];
  if (
    name === 'Case_Front_Mesh_Panel_Upper' ||
    name.startsWith('Case_Front_Bezel_') ||
    name === 'Case_Front_Logo_Awest'
  ) {
    return [0.28, 0, 0];
  }
  if (
    name === 'Case_Top_Magnetic_Dust_Filter_Mesh' ||
    name.startsWith('Case_Top_Filter_MagBorder_')
  ) {
    return [0, 0.22, 0];
  }
  if (name === 'Case_Bottom_PSU_Dust_Filter') return [0, -0.18, 0];
  if (name.startsWith('Case_Foot_') || name.startsWith('Case_Foot_RubberPad_')) {
    return [0, -0.12, 0];
  }
  if (name.startsWith('Case_PCIe_Slot_Cover_')) return [-0.18, 0, 0.05];
  if (
    name === 'Case_PCIe_Vertical_Lock_Bracket' ||
    name.startsWith('Case_PCIe_Lock_Screw_')
  ) {
    return [-0.22, 0, 0.08];
  }
  if (name.startsWith('Case_MB_Brass_Standoff_')) return [0, 0, 0.04];
  if (name.startsWith('Case_Front_Fan_Screw_')) return [0.25, 0, 0];
  if (name.startsWith('Case_Rear_Fan_Mount_Screw_')) return [-0.28, 0, 0];
  if (name.startsWith('Case_Rear_PSU_Screw_')) return [-0.20, -0.10, 0];
  if (name.startsWith('Case_SSD_Wall_Mounting_Screws_')) return [0.12, 0, 0.12];

  // 2. Three separate 120mm case fans
  if (name === 'Fan_Front_Top_Awest120_Unit') return [0.19, 0.05, 0.05];
  if (name === 'Fan_Front_Bottom_Awest120_Unit') return [0.19, -0.05, 0.05];
  if (name === 'Fan_Rear_Exhaust_Awest120_Unit') return [-0.22, 0.03, 0.05];

  // 3. Motherboard sub-parts (I/O shield, backplate, screws, chipset heatsink, CMOS battery)
  if (name === 'MB_Rear_IO_Shield_Plate') return [-0.13, 0, 0];
  if (name === 'MB_Rear_LGA1700_Socket_Backplate') return [0, 0, -0.06];
  if (name.startsWith('MB_Mount_Screw_')) return [0, 0, 0.075];
  if (name === 'MB_Chipset_Heatsink_H610') return [0, 0, 0.065];
  if (name === 'MB_CMOS_Battery_CR2032') return [0, 0, 0.075];
  if (name === 'MB_PCIe_x16_Retention_Clip') return [0, -0.015, 0.03];

  // 4. CPU package internal separation (Nickel-plated copper IHS vs green substrate PCB)
  if (name === 'CPU_IHS_Top_Surface' || name === 'CPU_IHS_Flange_Step') {
    return [-0.019, 0, 0.032];
  }

  // 5. Tower CPU Cooler layers (92mm fan, wire clips, top plate, fin stack, retention bracket, push-pins)
  if (name === 'Cooler_LGA1700_Retention_Bracket') return [0, 0, -0.065];
  if (name.startsWith('Cooler_Rear_PushPin_')) return [0, 0, -0.095];
  if (
    name === 'Cooler_Top_Plate_Brushed_Alu' ||
    name === 'Cooler_Top_Barcode_Sticker'
  ) {
    return [0, 0, 0.055];
  }
  if (name === 'Cooler_Fan_92mm_FRGB_Unit') return [0.085, 0, 0.025];
  if (name === 'Cooler_Fan_Wire_Clips_2x') return [0.045, 0, 0.025];

  // 6. Individual Crucial 16GB DDR4 RAM sticks (staggered ejection)
  if (name === 'RAM_Stick_Crucial_DDR4_SlotA1') return [-0.015, -0.015, -0.025];
  if (name === 'RAM_Stick_Crucial_DDR4_SlotB1') return [0.025, 0.03, 0.045];

  // 7. GeForce RTX 5060 Ti WINDFORCE 5-layer internal explosion
  if (name === 'GPU_Backplate_Metal') return [0, 0.065, 0];
  if (name === 'GPU_Rear_DualSlot_IO_Bracket') return [-0.065, 0, 0];
  if (
    name === 'GPU_Heatsink_Fin_Array_Split3Zone' ||
    name === 'GPU_Copper_Contact_Plate' || name === 'GPU_Copper_Heatpipes_3x'
  ) {
    return [0, -0.048, 0];
  }
  if (name === 'GPU_Shroud_Main_Body' || name === 'GPU_Side_Branding_Fascia') {
    return [0, -0.095, 0];
  }
  if (name === 'GPU_Windforce_Hawk_Fan_Left') return [-0.02, -0.145, 0.015];
  if (name === 'GPU_Windforce_Hawk_Fan_Right') return [0.02, -0.145, 0.015];

  // 8. Exascend 256GB SATA SSD & mounting screws
  if (name.startsWith('SSD_Side_Mounting_Screw_Left_')) return [-0.029, 0, 0];
  if (name.startsWith('SSD_Side_Mounting_Screw_Right_')) return [0.029, 0, 0];

  // 9. ASRock PRO-850B 850W PSU true top-to-bottom internal assembly:
  //    Top:    Steel enclosure and its perforated fan intake
  //    Middle: PSU_Internal_120mm_Fan (sits at Y=0.093 in upper fan chamber above heatsinks & transformers)
  //    Bottom: PSU_Internal_Main_And_DCDC_PCB + 2x Yellow Transformers + 2x Finned Heatsinks + Capacitors + PFC Coil
  //    Rear:   PSU_Rear_3D_Hex_Grille + IEC C14 Power Socket & Rocker Switch (-X exhaust panel)
  if (name === 'PSU_ASRock_PRO850B_Chassis' || name === 'PSU_Front_Cable_Exit_Grommet') return [-0.06, 0.145, 0.012];
  if (name.startsWith('PSU_Internal_120mm_Fan')) return [0.025, 0.044, 0];
  if (
    name === 'PSU_Internal_Main_And_DCDC_PCB' ||
    name === 'PSU_Internal_Yellow_Transformers_2x' ||
    name === 'PSU_Internal_Finned_Heatsinks_2x' ||
    name === 'PSU_Internal_APFC_And_Filter_Capacitors' ||
    name === 'PSU_Internal_PFC_Toroid_Coil'
  ) {
    return [0, -0.042, 0];
  }
  if (
    name === 'PSU_Rear_3D_Hex_Grille' ||
    name.startsWith('PSU_Rear_IEC_C14_') ||
    name === 'PSU_Switch_IO_Markings'
  ) {
    return [-0.082, -0.025, 0];
  }

  // Each plug withdraws along the mating socket's axis. The spare GPU plug stays on its branch.
  if (name === 'Cable_ATX_24Pin_Connector_Plug' || name === 'Cable_EPS_8Pin_CPU_Plug') return [0, 0, 0.027];
  if (name === 'Cable_PCIe_8Pin_GPU_Plug') return [0, 0, 0.026];
  if (name === 'Cable_SATA_Data_MB_Plug') return [0, 0, 0.021];
  if (name === 'Cable_SATA_Data_SSD_Plug' || name === 'Cable_SATA_Power_SSD_Plug') return [0, -0.026, 0];
  if (name === 'Cable_CPU_Cooler_4Pin_Plug' || (name.startsWith('Cable_FrontPanel_') && name.endsWith('_Plug'))) {
    return [0, 0, 0.020];
  }

  return null;
}

/**
 * 5x2 Knolling Exhibition Grid layout — every part rotated so its labeled,
 * detailed front face points directly toward the +Z viewer camera.
 */
const GRID_SHOWCASE = {
  '04_CPU_Intel_i5_12400F_Group':        { slot: [-0.62, 0.35, 0], scale: 3.2, rot: [0.24, 0.28, -0.06] },
  '03_Motherboard_Gigabyte_H610MK_Group':{ slot: [-0.31, 0.35, 0], scale: 0.95, rot: [0.16, 0.28, -0.04] },
  '06_RAM_Crucial_32GB_DDR4_Group':      { slot: [ 0.00, 0.35, 0], scale: 1.75, rot: [0.10, -1.24, -0.03] },
  '07_GPU_Gigabyte_RTX5060Ti_Group':     { slot: [ 0.31, 0.35, 0], scale: 0.95, rot: [-1.30, -0.18, 0.04] },
  '08_Storage_Exascend_SSD_256GB_Group': { slot: [ 0.62, 0.35, 0], scale: 1.95, rot: [0.14, 2.82, 0.04] },
  '05_CPU_Cooler_Awest_GTAV904_Group':   { slot: [-0.62, 0.06, 0], scale: 1.25, rot: [0.18, -0.92, 0.04] },
  '09_PSU_ASRock_PRO850B_Group':         { slot: [-0.31, 0.06, 0], scale: 1.05, rot: [0.24, 0.45, -0.06] },
  '10_Cables_And_Wiring_Group':          { slot: [ 0.00, 0.06, 0], scale: 0.72, rot: [0.16, 0.42, 0.0] },
  '02_Cooling_Case_Fans_Group':          { slot: [ 0.31, 0.06, 0], scale: 0.56, rot: [0.18, -0.55, 0.05] },
  '01_Case_Awest_AV201_Group':           { slot: [ 0.62, 0.06, 0], scale: 0.44, rot: [0.16, -0.52, 0.04] },
};

// Native Tab navigation follows the table as a Persian reader sees it at fit.
const GRID_PARTS = PC_PARTS.filter(part => GRID_SHOWCASE[part.groupName]).sort((first, second) => {
  const [firstX, firstY] = GRID_SHOWCASE[first.groupName].slot;
  const [secondX, secondY] = GRID_SHOWCASE[second.groupName].slot;
  return secondY - firstY || secondX - firstX;
});

/**
 * Isolated single-part showcase transform — camera sits on +Z ([0, 0.25, 0.56]).
 * World-space hero face normals verified from parsa_gaming_pc.glb:
 *   RAM label faces +Z with the long edge across the table and the contacts below.
 *   SSD Exascend front label:     -Z -> rotY =  2.84 aims directly at +Z (3/4 front)
 *   Cooler 92mm FRGB fan:         +X -> rotY = -0.92 shows fan + fins + copper pipes
 *   CPU IHS & MB PCB top face:    +Z -> gentle 3/4 tilt facing +Z
 */
const ISOLATED_SHOWCASE = {
  '04_CPU_Intel_i5_12400F_Group':        { slot: [0, 0.23, 0], scale: 3.4, rot: [0.22, 0.26, 0] },
  '03_Motherboard_Gigabyte_H610MK_Group':{ slot: [0, 0.23, 0], scale: 1.35, rot: [0.10, 0.24, 0] },
  '06_RAM_Crucial_32GB_DDR4_Group':      { slot: [0, 0.23, 0], scale: 2.05, rot: [-Math.PI / 2, 0, -Math.PI / 2] },
  '07_GPU_Gigabyte_RTX5060Ti_Group':     { slot: [0, 0.23, 0], scale: 1.35, rot: [1.23, 0.12, 0] },
  '08_Storage_Exascend_SSD_256GB_Group': { slot: [0, 0.23, 0], scale: 2.15, rot: [-1.20, Math.PI, 0] },
  '05_CPU_Cooler_Awest_GTAV904_Group':   { slot: [0, 0.23, 0], scale: 1.75, rot: [0.16, -0.92, 0] },
  '09_PSU_ASRock_PRO850B_Group':         { slot: [0, 0.19, 0], scale: 1.32, rot: [0.22, 0.42, 0] },
  '10_Cables_And_Wiring_Group':          { slot: [0, 0.23, 0], scale: 0.95, rot: [0.12, 0.38, 0] },
  '02_Cooling_Case_Fans_Group':          { slot: [0, 0.23, 0], scale: 0.95, rot: [0.15, -0.48, 0] },
  '01_Case_Awest_AV201_Group':           { slot: [0, 0.23, 0], scale: 0.85, rot: [0.12, -0.42, 0] },
};

function viewBlend(seconds, reducedMotion) {
  return reducedMotion ? 1 : THREE.MathUtils.smoothstep(seconds, 0, 0.8);
}

function CameraRig({
  selectedPart,
  selectedSubpartId,
  explodeAmount,
  manualFraming,
  subExplode,
  socketOpen,
  viewMode,
  customCamera,
  controlsRef,
  isTransitioningRef,
  fittedView,
  zoomTarget,
  motionPreference,
  viewportRef,
  sceneReady,
  cameraBookmark,
  resetView,
  fitRequest,
}) {
  const { camera, size } = useThree();
  const { position: desiredPos, target: desiredTarget } = fittedView;
  const transitionTimer = useRef(0);
  const resume = useRef(cameraBookmark?.current);
  const orbit = useMemo(() => ({
    aroundTarget: false,
    startTarget: new THREE.Vector3(),
    start: new THREE.Spherical(),
    end: new THREE.Spherical(),
    offset: new THREE.Vector3(),
  }), []);
  const frame = useMemo(() => {
    if (customCamera) return customCamera;
    if (viewMode === 'grid') return GRID_CAMERA;
    const detail = SUBPART_DETAILS[selectedSubpartId];
    if (detail) {
      if (viewMode === 'isolated') {
        return selectedPart?.views?.find(view => view.id === detail.viewId)
          ?? { pos: [0, 0.26, 0.42], target: [0, 0.23, 0] };
      }
      if (detail.cameraPos && detail.cameraTarget) {
        return { pos: detail.cameraPos, target: detail.cameraTarget };
      }
    }
    if (viewMode === 'isolated' && selectedPart) {
      const front = selectedPart.views?.find(view => view.id === 'front');
      if (front?.separated) return front;
      return { pos: [0, 0.25, subExplode ? 0.76 : 0.56], target: [0, subExplode ? 0.21 : 0.23, 0] };
    }
    if (socketOpen && viewMode === 'assembled') return SOCKET_CAMERA;
    if (selectedPart) return { pos: selectedPart.cameraPos, target: selectedPart.cameraTarget };
    return DEFAULT_CAMERA;
  }, [customCamera, viewMode, selectedSubpartId, selectedPart, subExplode, socketOpen]);
  const frameSpread = viewMode === 'assembled' && (frame === DEFAULT_CAMERA || frame === SOCKET_CAMERA)
    ? explodeAmount : 0;
  const framing = viewMode === 'isolated' && subExplode && frame.separated ? frame.separated : frame;

  // Render behind the glass toolbar, but keep the optical center and scale
  // in the unobstructed part of the widget. Only layout changes the frustum.
  useLayoutEffect(() => {
    const stage = viewportRef.current?.parentElement;
    if (!stage) return;
    function frameStage() {
      const height = stage.getBoundingClientRect().height;
      if (!height || !size.width || !size.height) return;
      const frameHeight = Math.min(height, size.width);
      const top = size.height - (height + frameHeight) / 2;
      camera.setViewOffset(size.width, frameHeight, 0, -top, size.width, size.height);
    }
    frameStage();
    const observer = new ResizeObserver(frameStage);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [camera, size.width, size.height, viewportRef]);

  // A new preset or an explicit Fit gives the camera back to the lesson.
  // Moving parts while examining them by hand keeps the reader's framing.
  useEffect(() => {
    manualFraming.current = false;
  }, [frame, resetView, fitRequest, manualFraming]);

  useEffect(() => {
    desiredPos.fromArray(framing.pos).lerp(EXPLODED_CAMERA.pos, frameSpread);
    desiredTarget.fromArray(framing.target).lerp(EXPLODED_CAMERA.target, frameSpread);
    fittedView.distance = desiredPos.distanceTo(desiredTarget);
    if (resume.current && controlsRef.current) {
      camera.position.fromArray(resume.current.position);
      controlsRef.current.target.fromArray(resume.current.target);
      controlsRef.current.minDistance = selectedPart?.id === 'cables' ? 0.035 : 0.11;
      manualFraming.current = true;
      isTransitioningRef.current = false;
      resume.current = null;
      controlsRef.current.update();
      return;
    }
    if (manualFraming.current) return;
    zoomTarget.current = null;
    // The first visible model opens at its own preset, including an isolated
    // part selected while the download is pending.
    if (!sceneReady.current && controlsRef.current) {
      camera.position.copy(desiredPos);
      controlsRef.current.target.copy(desiredTarget);
      controlsRef.current.update();
      isTransitioningRef.current = false;
    } else {
      isTransitioningRef.current = true;
    }
    transitionTimer.current = 0;
  }, [framing, frameSpread, resetView, fitRequest, camera, controlsRef, isTransitioningRef,
    fittedView, manualFraming, sceneReady, selectedPart, zoomTarget]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const minDistance = selectedPart?.id === 'cables' ? 0.035 : 0.11;
    // When leaving a connector close-up, restore the usual limit as the camera
    // moves out. Raising it ahead of the camera would skip the start of the flight.
    if (controls.minDistance !== minDistance) {
      controls.minDistance = Math.min(minDistance, controls.getDistance());
    }
    if (zoomTarget.current !== null) {
      const distance = controls.getDistance();
      const logStep = Math.log(zoomTarget.current / distance);
      const finish = motionPreference.matches || Math.abs(logStep) < 0.0001;
      const fraction = finish ? 1 : 1 - Math.exp(-14 * Math.min(delta, 0.1));
      controls.dollyIn(Math.exp(logStep * fraction));
      if (finish) zoomTarget.current = null;
    }
    if (!isTransitioningRef.current) return;
    if (transitionTimer.current === 0) {
      orbit.startTarget.copy(controls.target);
      orbit.start.setFromVector3(orbit.offset.subVectors(camera.position, controls.target));
      orbit.end.setFromVector3(orbit.offset.subVectors(desiredPos, desiredTarget));
      const turn = orbit.end.theta - orbit.start.theta;
      const shortestTurn = Math.atan2(Math.sin(turn), Math.cos(turn));
      orbit.end.theta = orbit.start.theta + shortestTurn;
      // A straight path from the back of the case to its front cuts through the model.
      orbit.aroundTarget = Math.abs(shortestTurn) > Math.PI / 2 || viewMode === 'isolated' ||
        viewMode === 'grid' || (viewMode === 'assembled' && selectedPart?.id === 'case' && customCamera);
    }
    if (orbit.aroundTarget) {
      transitionTimer.current += delta;
      const blend = viewBlend(transitionTimer.current, motionPreference.matches);
      const { start, end } = orbit;
      orbit.offset.setFromSphericalCoords(
        THREE.MathUtils.lerp(start.radius, end.radius, blend),
        THREE.MathUtils.lerp(start.phi, end.phi, blend),
        THREE.MathUtils.lerp(start.theta, end.theta, blend)
      );
      controls.target.lerpVectors(orbit.startTarget, desiredTarget, blend);
      camera.position.copy(controls.target).add(orbit.offset);
      controls.update();
      if (blend === 1) isTransitioningRef.current = false;
      return;
    }
    transitionTimer.current += delta;
    const rate = viewMode === 'inCase' ? 2.4 : 5.5;
    const maxTime = viewMode === 'inCase' ? 2.2 : 1.4;
    const step = motionPreference.matches ? 1 : 1 - Math.exp(-delta * rate);
    camera.position.lerp(desiredPos, step);
    controlsRef.current.target.lerp(desiredTarget, step);
    controlsRef.current.update();

    if (
      (camera.position.distanceTo(desiredPos) < 0.004 &&
        controlsRef.current.target.distanceTo(desiredTarget) < 0.004) ||
      transitionTimer.current > maxTime
    ) {
      isTransitioningRef.current = false;
    }
  });

  return null;
}

const PART_BY_ID = Object.fromEntries(PC_PARTS.map((p) => [p.id, p]));

function viewerPalette(light) {
  const style = getComputedStyle(document.documentElement);
  const color = token => new THREE.Color(style.getPropertyValue(token).trim());
  const accent = color('--color-primary');
  const surface = color('--color-bg');
  const muted = color('--color-text-muted');
  return {
    accent,
    edge: accent.clone().lerp(new THREE.Color(0xffffff), 0.18),
    cell: surface.clone().lerp(muted, light ? 0.48 : 0.08),
    section: surface.clone().lerp(muted, light ? 0.68 : 0.2),
  };
}

function ensureGroupOutline(grp, edgeColor) {
  if (grp.userData.outlineBuilt) return grp.userData.outlineLines || [];
  const lines = [];
  const cableHarness = grp.name === PART_BY_ID.cables.groupName;
  const lineMat = new THREE.LineBasicMaterial({
    color: edgeColor, transparent: true, opacity: 0.95, depthWrite: false,
  });
  grp.traverse((child) => {
    if (
      child.isMesh &&
      child.geometry &&
      // Static edges stay at the old socket when a flexible wire bends.
      !child.geometry.morphAttributes.position?.length &&
      // Outline the plug faces. Edges around the loops make spare wires look like a glowing coil.
      !(cableHarness && /_Insulation$|_Wire_/.test(child.material?.name)) &&
      !child.material?.userData?.preserveFanFinish &&
      child.name !== '__outline_helper__'
    ) {
      const edgesGeo = new THREE.EdgesGeometry(child.geometry, 26);
      const seg = new THREE.LineSegments(edgesGeo, lineMat);
      seg.name = '__outline_helper__';
      seg.raycast = () => {};
      seg.visible = false;
      seg.renderOrder = 25;
      child.add(seg);
      lines.push(seg);
    }
  });
  grp.userData.outlineBuilt = true;
  grp.userData.outlineLines = lines;
  return lines;
}

function applyGroupOpacity(grp, nextOpacity) {
  const prev = grp.userData.appliedOpacity;
  if (prev !== undefined && Math.abs(prev - nextOpacity) < 0.002) return;
  grp.userData.appliedOpacity = nextOpacity;

  const mats = grp.userData.groupMaterials || [];
  const isOpaque = nextOpacity >= 0.99;

  mats.forEach((mat) => {
    const baseOp = mat.userData.baseOpacity ?? 1;
    const baseTrans = Boolean(mat.userData.baseTransparent);
    const baseDW = mat.userData.baseDepthWrite ?? true;

    if (isOpaque) {
      mat.opacity = baseOp;
      if (mat.transparent !== baseTrans) {
        mat.transparent = baseTrans;
        mat.needsUpdate = true;
      }
      if (mat.depthWrite !== baseDW) {
        mat.depthWrite = baseDW;
        mat.needsUpdate = true;
      }
    } else {
      if (baseTrans && baseOp < 0.6) {
        mat.opacity = Math.min(baseOp, nextOpacity * 0.65);
      } else {
        mat.opacity = baseOp * nextOpacity;
      }
      if (!mat.transparent) {
        mat.transparent = true;
        mat.needsUpdate = true;
      }
      if (mat.depthWrite) {
        mat.depthWrite = false;
        mat.needsUpdate = true;
      }
    }
  });
}

function PCModel({
  palette,
  selectedPartId,
  onSelectPart,
  onGridLabelMount,
  explodeAmount: spread,
  subExplode = false,
  fansSpinning,
  motionPreference,
  fanSpeedMultiplier,
  rgbEnabled,
  doorOpen,
  cablesUnplugged,
  socketOpen,
  hideCaseShell,
  viewMode,
  showGridLabels = true,
  inspection,
  onModelDrawn,
}) {
  const { scene: rawScene } = useGLTF(MODEL_FILE);

  // Clone scene per mount so multiple inline chapter stages can coexist cleanly
  const scene = useMemo(() => rawScene.clone(true), [rawScene]);

  const locationPins = useMemo(() => {
    if (viewMode === 'inCase' && selectedPartId) return [{ label: partName(selectedPartId) }];
    return (inspection?.pins ?? []).flatMap(pin => {
      const mesh = scene.getObjectByName(pin.mesh);
      if (!mesh) return [];
      const center = new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3());
      // Open frames can have an empty geometric center. Anchor their labels
      // directly on the small patch of contacts or the metal lever.
      const point = pin.point ? new THREE.Vector3(...pin.point) : mesh.worldToLocal(center);
      return [{ label: pin.label, mesh, center: point }];
    });
  }, [scene, inspection?.pins, viewMode, selectedPartId]);

  useLayoutEffect(() => {
    const hidden = (inspection?.hideMeshes ?? []).map(name => scene.getObjectByName(name));
    if (inspection?.cablePrefix || inspection?.showPowerCables) {
      const wires = scene.getObjectByName(PART_BY_ID.cables.groupName);
      const show = inspection.showPowerCables
        ? node => /^Cable_(ATX_|EPS_|PCIe_|SATA_Power_|PSU_Spare_12V2x6_|PSU_Molex_|Molex_|RearChamber_Molex)/.test(node.name)
        : node => node.name.startsWith(inspection.cablePrefix);
      hidden.push(...wires.children.filter(node => !show(node)));
    }
    const visible = hidden.filter(node => node?.visible);
    visible.forEach(node => { node.visible = false; });
    return () => visible.forEach(node => { node.visible = true; });
  }, [scene, inspection?.hideMeshes, inspection?.cablePrefix, inspection?.showPowerCables]);

  const startupFrames = useRef(0);
  const topGroupsRef = useRef({});
  const locationPinRefs = useRef([]);
  const markerRefs = useRef([]);
  const projectedPin = useMemo(() => new THREE.Vector3(), []);
  const subNodesRef = useRef([]);
  const flexibleWiresRef = useRef([]);
  const fanBladesRef = useRef([]);
  const fanLayout = useRef({ start: 0, end: 0, amount: 0, seconds: 0 });
  const gpuFansRef = useRef([]);
  const psuFanRef = useRef(null);
  const glassDoorPivotRef = useRef(null);
  const ilmRetentionRef = useRef(null);
  const ilmLeverRef = useRef(null);
  const socketOpening = useRef(0);
  const dimmLatchesRef = useRef([]);
  const frgbMaterialsRef = useRef([]);
  const impellerTexturesRef = useRef([]);

  useMemo(() => {
    const groups = {};
    const subNodes = [];
    const flexibleWires = [];
    const blades = [];
    const gpuFans = [];
    const dimmLatches = [];
    const frgbMats = [];
    const impellerTextures = new Map();
    function impellerTexture(source) {
      if (!source) return null;
      if (!impellerTextures.has(source)) {
        const texture = source.clone();
        texture.center.set(0.5, 0.5);
        impellerTextures.set(source, texture);
      }
      return impellerTextures.get(source);
    }

    // Ensure PSU internal 120mm fan sits in the upper fan chamber (Y=0.093) above heatsinks & transformers
    scene.traverse((obj) => {
      if (obj.name === 'PSU_Internal_120mm_Fan') {
        obj.position.y = 0.093;
      }
    });

    const rootNode = scene.getObjectByName('PC_Build_Root_Node') || scene;
    rootNode.children.forEach((child) => {
      const partId = GROUP_TO_PART_ID[child.name];
      if (partId) {
        groups[child.name] = child;
        if (!child.userData.restStored) {
          child.userData.restPos = child.position.clone();
          child.userData.restQuat = child.quaternion.clone();
          child.userData.restScale = child.scale.clone();
          const box = new THREE.Box3().setFromObject(child);
          const center = new THREE.Vector3();
          box.getCenter(center);
          child.userData.restCenter = center;
          const surface = child.getObjectByName(LOCATION_MESH[partId]) || child;
          const point = box.setFromObject(surface).getCenter(new THREE.Vector3());
          // Frame the casing even when the attached wire bundle extends past it.
          if (partId === 'psu') child.userData.restCenter.copy(point);
          child.userData.locationPoint = child.worldToLocal(point);
          child.userData.restStored = true;
        }

        // Clone materials per top-level group so each group can fade/glow independently
        const groupMats = [];
        const clonedMap = new Map();
        child.traverse((node) => {
          if (!node.isMesh || !node.material) return;
          // The front grille has modeled thickness. Drawing its far wall as well
          // as the near one puts two mesh screens in front of the illuminated fans.
          // The flat dust filters use the same source material and need both sides.
          const frontGrille = node.name === 'Case_Front_Mesh_Panel_Upper';
          const cache = frontGrille ? new Map() : clonedMap;
          const cloneOne = (m) => {
            if (!m) return m;
            if (cache.has(m)) return cache.get(m);
            const c = m.clone();
            if (frontGrille) c.side = THREE.FrontSide;
            const isFRGB = Boolean(c.name && c.name.includes('FRGB'));
            c.userData = {
              ...c.userData,
              baseOpacity: typeof c.opacity === 'number' ? c.opacity : 1,
              baseTransparent: Boolean(c.transparent),
              baseDepthWrite:
                c.depthWrite !== undefined ? Boolean(c.depthWrite) : true,
              isFRGB,
              preserveFanFinish: isFRGB || c.name === 'Mat_PSU_Fan_Charcoal' ||
                c.name === 'Mat_GPU_Fan_Graphite' || c.name.startsWith('Mat_Fan_Hub_') ||
                ((partId === 'cpu_cooler' || partId === 'case_fans') && c.name === 'Mat_Case_ABS_Plastic_Black'),
            };
            if (isFRGB) {
              if (c.name === 'Mat_Awest_FRGB_Blades') {
                c.map = impellerTexture(c.map);
                c.emissiveMap = impellerTexture(c.emissiveMap);
              }
              frgbMats.push({
                material: c,
                colorMap: c.map,
                glowMap: c.emissiveMap,
                color: c.color.clone(),
                glow: c.emissive.clone(),
                intensity: c.emissiveIntensity,
                roughness: c.roughness,
              });
            } else if (c.emissive) {
              c.emissive.setRGB(0, 0, 0);
              c.emissiveIntensity = 0;
            }
            cache.set(m, c);
            groupMats.push(c);
            return c;
          };
          node.material = Array.isArray(node.material)
            ? node.material.map(cloneOne)
            : cloneOne(node.material);
        });
        child.userData.groupMaterials = groupMats;

        const startSilent =
          (viewMode === 'isolated' || viewMode === 'inCase') &&
          selectedPartId &&
          partId !== selectedPartId;
        child.userData.curOpacity = startSilent ? 0.0 : 1.0;
        applyGroupOpacity(child, child.userData.curOpacity);
        if (startSilent && viewMode === 'isolated') {
          child.visible = false;
        }

        // Snap directly to showcase pose on initial mount so isolated/grid views
        // show the front face immediately on frame 0 (while still animating smoothly on mode switches).
        if (viewMode === 'isolated' && selectedPartId && partId === selectedPartId) {
          const cfg = ISOLATED_SHOWCASE[child.name];
          if (cfg) {
            const targetEuler = new THREE.Euler(...(inspection?.modelRotation ?? cfg.rot));
            const targetQuat = new THREE.Quaternion().setFromEuler(targetEuler);
            const rotatedCenter = child.userData.restCenter
              .clone()
              .multiplyScalar(cfg.scale)
              .applyEuler(targetEuler);
            child.position.copy(new THREE.Vector3(...cfg.slot).sub(rotatedCenter));
            child.quaternion.copy(targetQuat);
            child.scale.set(cfg.scale, cfg.scale, cfg.scale);
          }
        } else if (viewMode === 'grid') {
          const cfg = GRID_SHOWCASE[child.name];
          if (cfg) {
            const targetEuler = new THREE.Euler(...cfg.rot);
            const targetQuat = new THREE.Quaternion().setFromEuler(targetEuler);
            const rotatedCenter = child.userData.restCenter
              .clone()
              .multiplyScalar(cfg.scale)
              .applyEuler(targetEuler);
            child.position.copy(new THREE.Vector3(...cfg.slot).sub(rotatedCenter));
            child.quaternion.copy(targetQuat);
            child.scale.set(cfg.scale, cfg.scale, cfg.scale);
          }
        }
      }
    });

    scene.traverse((obj) => {
      if (!obj.userData.subRestStored) {
        obj.userData.subRestPos = obj.position.clone();
        obj.userData.subRestRot = obj.rotation.clone();
        obj.userData.subRestStored = true;
      }

      const wireShape = obj.morphTargetDictionary?.Unplugged;
      if (wireShape !== undefined) flexibleWires.push({ mesh: obj, index: wireShape });
      const subOffset = getSubNodeExplodeOffset(obj.name);
      if (subOffset) {
        subNodes.push({ obj, offset: new THREE.Vector3(...subOffset) });
      }

      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }

      if (obj.name.endsWith('_Impeller_Blades_9x')) {
        blades.push(obj);
      } else if (obj.name.startsWith('GPU_Windforce_Hawk_Fan_')) {
        gpuFans.push(obj);
      } else if (obj.name === 'PSU_Internal_120mm_Fan') {
        psuFanRef.current = obj;
      } else if (obj.name === 'Case_Glass_Door_Hinge_Pivot') {
        glassDoorPivotRef.current = obj;
      } else if (obj.name === 'MB_Socket_LGA1700_ILM_Retention') {
        ilmRetentionRef.current = obj;
      } else if (obj.name === 'MB_Socket_LGA1700_ILM_Lever') {
        ilmLeverRef.current = obj;
      } else if (
        obj.name.startsWith('MB_DIMM_Slot_DDR4_') &&
        obj.name.includes('_Latch_')
      ) {
        dimmLatches.push(obj);
      }
    });

    topGroupsRef.current = groups;
    subNodesRef.current = subNodes;
    flexibleWiresRef.current = flexibleWires;
    fanBladesRef.current = blades;
    gpuFansRef.current = gpuFans;
    dimmLatchesRef.current = dimmLatches;
    frgbMaterialsRef.current = frgbMats;
    impellerTexturesRef.current = [...impellerTextures.values()];
  }, [scene]);

  useEffect(() => {
    const textures = impellerTexturesRef.current;
    return () => textures.forEach(texture => texture.dispose());
  }, [scene]);

  useEffect(() => {
    for (const lit of frgbMaterialsRef.current) {
      const mat = lit.material;
      // The model bakes the LED rainbow into both the surface and the glow.
      mat.map = rgbEnabled ? lit.colorMap : null;
      mat.emissiveMap = rgbEnabled ? lit.glowMap : null;
      if (rgbEnabled) {
        mat.color.copy(lit.color);
        mat.emissive.copy(lit.glow);
      } else {
        mat.color.set('#e4e4e1');
        mat.emissive.set(0x000000);
      }
      mat.emissiveIntensity = rgbEnabled ? lit.intensity : 0;
      mat.roughness = rgbEnabled ? lit.roughness : 0.48;
      mat.needsUpdate = true;
    }
  }, [scene, rgbEnabled]);

  useFrame((state, delta) => {
    const firstFrame = startupFrames.current === 0;
    if (firstFrame) {
      startupFrames.current = 1;
      state.invalidate();
    } else if (startupFrames.current === 1) {
      // The first frame has drawn the model. Enable input and continuous animation.
      startupFrames.current = 2;
      onModelDrawn();
    }
    const step = firstFrame ? 1 : Math.min(1, delta * 7);
    const speed = fansSpinning ? fanSpeedMultiplier : 0;

    const subSpread = viewMode === 'isolated' && subExplode ? 1 : spread;
    const arrangingFans = viewMode === 'isolated' && selectedPartId === 'case_fans';
    // Move the three frames at the same pace as their framing camera. A second
    // click halfway through starts the return from their current positions.
    const layout = fanLayout.current;
    if (!arrangingFans) {
      layout.start = subSpread;
      layout.end = subSpread;
      layout.amount = subSpread;
    } else {
      if (layout.end !== subSpread) {
        layout.start = layout.amount;
        layout.end = subSpread;
        layout.seconds = 0;
      }
      if (layout.amount !== layout.end) {
        layout.seconds += delta;
        layout.amount = THREE.MathUtils.lerp(layout.start, layout.end, viewBlend(layout.seconds, motionPreference.matches));
      }
    }

    // 1. Spin fans around their true local blade axes
    if (speed > 0) {
      const impellerAngle = (fanBladesRef.current[0]?.rotation.x ?? 0) + delta * 9.5 * speed;
      for (const blade of fanBladesRef.current) blade.rotation.x = impellerAngle;
      // The fixed LEDs are on the frame. Rotate the blade UVs back into that
      // frame, so each moving blade passes through stationary bands of light.
      for (const texture of impellerTexturesRef.current) {
        texture.rotation = impellerAngle;
      }
      gpuFansRef.current.forEach((fan, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        fan.rotation.y += delta * 8.0 * speed * dir;
      });
      if (psuFanRef.current) {
        psuFanRef.current.rotation.y += delta * 6.5 * speed;
      }
    }

    // 2. Swing Tempered Glass Door around its rear hinge (+Y axis)
    if (glassDoorPivotRef.current) {
      const doorFullyOpen = doorOpen || socketOpen || (selectedPartId && selectedPartId !== 'case');
      let doorFraction = 0;
      if (viewMode === 'inCase') doorFraction = 1;
      if (viewMode === 'assembled') {
        doorFraction = doorFullyOpen ? 1 : THREE.MathUtils.smoothstep(spread, 0, 0.25);
      }
      const targetAngle = -1.18 * doorFraction;
      glassDoorPivotRef.current.rotation.y = THREE.MathUtils.lerp(
        glassDoorPivotRef.current.rotation.y,
        targetAngle,
        step
      );
      const targetZ =
        viewMode === 'assembled' ? spread * 0.22 : 0;
      glassDoorPivotRef.current.position.z = THREE.MathUtils.lerp(
        glassDoorPivotRef.current.position.z,
        glassDoorPivotRef.current.userData.subRestPos.z + targetZ,
        step
      );
    }

    // 3. LGA1700 Socket ILM Retention Frame & Lever
    const socketFullyOpen = socketOpen ||
      (viewMode === 'isolated' && selectedPartId === 'motherboard' && subExplode);
    const socketFraction = socketFullyOpen ? 1 : THREE.MathUtils.smoothstep(spread, 0.1, 0.45);
    socketOpening.current = THREE.MathUtils.lerp(socketOpening.current, socketFraction, step);
    [ilmRetentionRef.current, ilmLeverRef.current].forEach((mesh) => {
      if (!mesh) return;
      if (mesh.userData.socketRestRotX === undefined) mesh.userData.socketRestRotX = mesh.rotation.x;
      // The handle and load plate pivot at opposite ends of the socket, both
      // lifting away from the PCB. Release the handle before raising the plate.
      const isLever = mesh === ilmLeverRef.current;
      const curAngle = isLever
        ? -1.25 * THREE.MathUtils.smoothstep(socketOpening.current, 0, 0.62)
        : 1.25 * THREE.MathUtils.smoothstep(socketOpening.current, 0.34, 1);
      mesh.rotation.x = mesh.userData.socketRestRotX + curAngle;
    });

    // 4. Separate the individual layers within each group.
    const cableTravel = cablesUnplugged ? Math.max(1, subSpread) : subSpread;
    for (const { mesh, index } of flexibleWiresRef.current) {
      mesh.morphTargetInfluences[index] = THREE.MathUtils.lerp(mesh.morphTargetInfluences[index], cableTravel, step);
    }
    subNodesRef.current.forEach(({ obj, offset }) => {
      const rest = obj.userData.subRestPos;
      if (!rest) return;
      const isCablePlug = obj.name.startsWith('Cable_') && obj.name.endsWith('_Plug');
      const ramOnTable = viewMode === 'isolated' && selectedPartId === 'ram' && obj.name.startsWith('RAM_Stick_');
      const fanOnTable = arrangingFans && obj.name.startsWith('Fan_') && obj.name.endsWith('_Unit');
      let factor = isCablePlug ? cableTravel : subSpread;
      if (fanOnTable) factor = layout.amount;
      // The two DIMMs overlap head-on in their sockets. Lay them apart on the
      // inspection table, and return both to their mounts in the case view.
      if (ramOnTable) {
        const pullLowerStick = subExplode && obj.name.endsWith('_SlotA1');
        factor = pullLowerStick ? 1.56 : 0.59;
      }

      const tx = ramOnTable
        ? topGroupsRef.current[PART_BY_ID.ram.groupName].userData.restCenter.x
        : rest.x + offset.x * factor;
      const ty = rest.y + offset.y * factor;
      const tz = rest.z + offset.z * factor;
      const partStep = fanOnTable ? 1 : step;
      obj.position.x = THREE.MathUtils.lerp(obj.position.x, tx, partStep);
      obj.position.y = THREE.MathUtils.lerp(obj.position.y, ty, partStep);
      obj.position.z = THREE.MathUtils.lerp(obj.position.z, tz, partStep);
      if (obj.name.startsWith('SSD_Side_Mounting_Screw_')) {
        const outwardTurns = THREE.MathUtils.clamp((obj.position.x - rest.x) / 0.012, -1, 1);
        obj.rotation.x = obj.userData.subRestRot.x + outwardTurns * 2 * Math.PI;
      }
    });

    // 5. Position, rotate, scale, fade, and outline the 10 top-level groups
    const pulse = 0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 4.2);

    Object.entries(topGroupsRef.current).forEach(([groupName, grp]) => {
      const partId = GROUP_TO_PART_ID[groupName];
      const restPos = grp.userData.restPos;
      const restCenter = grp.userData.restCenter || new THREE.Vector3();
      const isSelected = Boolean(selectedPartId && partId === selectedPartId);

      // Determine target opacity for smooth fade-in / X-ray ghosting
      const attachedPowerCables = viewMode === 'isolated' && selectedPartId === 'psu' &&
        inspection?.showPowerCables && partId === 'cables';
      let targetOpacity = 1.0;
      if (viewMode === 'isolated' && selectedPartId) {
        targetOpacity = isSelected || attachedPowerCables ? 1.0 : 0.0;
      } else if (viewMode === 'inCase' && selectedPartId) {
        if (isSelected) {
          targetOpacity = 1.0;
        } else if (selectedPartId === 'cpu' && partId === 'cpu_cooler') {
          // The heatsink covers the CPU. Fade it out in place to see the socket.
          targetOpacity = 0;
        } else if (selectedPartId === 'case') {
          targetOpacity = 0.42;
        } else {
          targetOpacity =
            partId === 'case' ? (hideCaseShell ? 0.0 : 0.20) : 0.25;
        }
      } else if (partId === 'case' && hideCaseShell) {
        targetOpacity = 0.0;
      }

      const curOpacity = grp.userData.curOpacity ?? 1.0;
      const fadeRate =
        viewMode === 'inCase' && !isSelected ? 1.85 : 4.8;
      const nextOpacity = THREE.MathUtils.lerp(
        curOpacity,
        targetOpacity,
        firstFrame ? 1 : Math.min(1, delta * fadeRate)
      );
      grp.userData.curOpacity = nextOpacity;
      applyGroupOpacity(grp, nextOpacity);

      // Glowing Edge Outline + Pulsing Emissive Highlight when viewing a part inside the ghosted case
      const shouldGlowOutline = viewMode === 'inCase' && isSelected;
      if (shouldGlowOutline) {
        const lines = ensureGroupOutline(grp, palette.edge);
        if (lines.length) {
          const material = lines[0].material;
          material.color.copy(palette.edge);
          material.opacity = 0.74 + 0.26 * pulse;
        }
        lines.forEach((seg) => {
          seg.visible = true;
        });
        const mats = grp.userData.groupMaterials || [];
        mats.forEach((mat) => {
          if (!mat.userData.preserveFanFinish && mat.emissive) {
            mat.emissive.copy(palette.accent);
            mat.emissiveIntensity = 0.22 + 0.18 * pulse;
          }
        });
        grp.userData.wasGlowing = true;
      } else {
        if (grp.userData.outlineLines) {
          grp.userData.outlineLines.forEach((seg) => {
            seg.visible = false;
          });
        }
        if (grp.userData.wasGlowing) {
          const mats = grp.userData.groupMaterials || [];
          mats.forEach((mat) => {
            if (!mat.userData.preserveFanFinish && mat.emissive) {
              mat.emissive.setRGB(0, 0, 0);
              mat.emissiveIntensity = 0;
            }
          });
          grp.userData.wasGlowing = false;
        }
      }

      if (viewMode === 'grid') {
        grp.visible = true;
        const cfg = GRID_SHOWCASE[groupName] || {
          slot: [0, 0.2, 0],
          scale: 1,
          rot: [0, 0, 0],
        };
        const targetScale = cfg.scale;
        const targetEuler = new THREE.Euler(...cfg.rot);
        const targetQuat = new THREE.Quaternion().setFromEuler(targetEuler);
        const rotatedCenter = restCenter
          .clone()
          .multiplyScalar(targetScale)
          .applyEuler(targetEuler);
        const targetPos = new THREE.Vector3(...cfg.slot).sub(rotatedCenter);

        grp.position.lerp(targetPos, step);
        grp.quaternion.slerp(targetQuat, step);
        grp.scale.lerp(
          new THREE.Vector3(targetScale, targetScale, targetScale),
          step
        );
      } else if (viewMode === 'isolated' && selectedPartId) {
        if (isSelected) {
          grp.visible = true;
          const cfg = ISOLATED_SHOWCASE[groupName] || {
            slot: [0, 0.23, 0],
            scale: 1.2,
            rot: [0, 0, 0],
          };
          const targetEuler = new THREE.Euler(...(inspection?.modelRotation ?? cfg.rot));
          const center = restCenter.clone().multiply(grp.scale).applyQuaternion(grp.quaternion).add(grp.position);
          center.lerp(new THREE.Vector3(...cfg.slot), step);
          grp.quaternion.slerp(new THREE.Quaternion().setFromEuler(targetEuler), step);
          grp.scale.lerp(new THREE.Vector3().setScalar(cfg.scale), step);
          // Turn the board around its visible center while travelling between its two faces.
          const rotatedCenter = restCenter.clone().multiply(grp.scale).applyQuaternion(grp.quaternion);
          grp.position.copy(center.sub(rotatedCenter));
        } else if (attachedPowerCables) {
          const supply = topGroupsRef.current[PART_BY_ID.psu.groupName];
          grp.visible = true;
          grp.position.copy(supply.position);
          grp.quaternion.copy(supply.quaternion);
          grp.scale.copy(supply.scale);
        } else {
          // Keep non-selected groups at their assembled rest coordinates while fading out,
          // so when switching to 'inCase' they fade in smoothly right in place!
          grp.visible = nextOpacity > 0.01;
          grp.position.copy(restPos);
          grp.quaternion.copy(grp.userData.restQuat);
          grp.scale.copy(grp.userData.restScale);
        }
      } else {
        // Assembled / Exploded / In-Case X-Ray PC Mode
        grp.visible = nextOpacity > 0.01;

        const exp = EXPLODE_GROUP_OFFSETS[groupName] || [0, 0, 0];
        let tx = restPos.x + exp[0] * spread;
        let ty = restPos.y + exp[1] * spread;
        let tz = restPos.z + exp[2] * spread;

        // The socket needs extra clearance until the spread itself exposes it.
        const clearance = 1 - THREE.MathUtils.smoothstep(spread, 0, 0.45);
        if (partId === 'cpu' && socketOpen) {
          ty += 0.015 * clearance;
          tz += 0.045 * clearance;
        }
        if (partId === 'cpu_cooler' && viewMode !== 'inCase' && (socketOpen || selectedPartId === 'cpu')) {
          tx -= 0.16 * clearance;
          ty += 0.08 * clearance;
          tz += 0.20 * clearance;
        }

        // Smooth cinematic flight speed (delta * 2.2) when gliding from isolated showcase into the case
        const moveStep =
          !firstFrame && viewMode === 'inCase' && isSelected
            ? Math.min(1, delta * 2.2)
            : step;

        grp.position.lerp(new THREE.Vector3(tx, ty, tz), moveStep);
        grp.quaternion.slerp(grp.userData.restQuat, moveStep);
        grp.scale.lerp(grp.userData.restScale, moveStep);
      }

      if (isSelected) {
        locationPins.forEach((pin, index) => {
          const anchor = locationPinRefs.current[index]?.position;
          if (!anchor) return;
          if (pin.mesh) pin.mesh.localToWorld(anchor.copy(pin.center));
          else grp.localToWorld(anchor.copy(grp.userData.locationPoint));
          const marker = markerRefs.current[index];
          if (marker) {
            const x = projectedPin.copy(anchor).project(state.camera).x;
            const roomOnRight = (1 - x) * state.size.width / 2;
            // Keep the label inside the canvas while its pin follows the part.
            marker.toggleAttribute('data-label-left', x > 0 && roomOnRight < marker.firstElementChild.offsetWidth + 32);
          }
        });
      }
    });
  });

  // Only allow direct mesh click-to-select in 5x2 Grid Mode and ONLY on clean taps (not orbit drags!)
  const handleGridMeshClick = (e) => {
    if (viewMode !== 'grid') return;
    if (e.delta > 4) return;
    e.stopPropagation();
    let curr = e.object;
    while (curr && curr.parent) {
      if (GROUP_TO_PART_ID[curr.name]) {
        const partId = GROUP_TO_PART_ID[curr.name];
        if (onSelectPart) onSelectPart(partId);
        return;
      }
      curr = curr.parent;
    }
  };

  return (
    <group onClick={handleGridMeshClick}>
      <primitive object={scene} />

      {/* Pin the label to its physical surface throughout camera and model movement. */}
      {PART_BY_ID[selectedPartId] && locationPins.map((pin, index) => (
        <group key={pin.label} ref={node => { locationPinRefs.current[index] = node; }}>
          <Html zIndexRange={[30, 0]} pointerEvents="none">
            <div className="tv-location-marker" ref={node => { markerRefs.current[index] = node; }}>
              <span className="tv-incase-pin">{pin.label}</span>
            </div>
          </Html>
        </group>
      ))}

      {/* 3D Part Labels in Knolling Grid Mode */}
      {viewMode === 'grid' &&
        showGridLabels &&
        GRID_PARTS.map((part) => {
          const cfg = GRID_SHOWCASE[part.groupName];
          return (
            <Html
              key={part.id}
              position={[cfg.slot[0], cfg.slot[1] - 0.125, cfg.slot[2]]}
              center
              zIndexRange={[20, 0]}
            >
              <button
                type="button"
                className="tv-3d-chip"
                ref={onGridLabelMount}
                data-part={part.id}
                data-focus-key={part.id}
                onClick={(e) => {
                  e.stopPropagation();
                  if (onSelectPart) onSelectPart(part.id);
                }}
              >
                <span className="tv-3d-dot" />
                <span>{partName(part.id)}</span>
              </button>
            </Html>
          );
        })}
    </group>
  );
}

export default function PCScene3D({
  rendering = true,
  cameraBookmark,
  selectedPartId = null,
  selectedSubpartId = null,
  onSelectPart,
  onGridLabelMount,
  onSelectSubpart,
  exploded = false,
  explodeAmount = exploded ? 1 : 0,
  subExplode = false,
  fansSpinning = true,
  fanSpeedMultiplier = 1,
  rgbEnabled = true,
  doorOpen = false,
  cablesUnplugged = false,
  socketOpen = false,
  hideCaseShell = false,
  viewMode = 'assembled',
  customCamera = null,
  theme = 'dark',
  showGridLabels = true,
  resetView = 0,
}) {
  const controlsRef = useRef();
  const sceneReady = useRef(false);
  const [ready, setReady] = useState(false);
  const markReady = useCallback(() => {
    sceneReady.current = true;
    setReady(true);
  }, []);
  const spread = THREE.MathUtils.clamp(explodeAmount, 0, 1);
  const manualFraming = useRef(false);
  const isTransitioningRef = useRef(false);
  const fittedView = useMemo(() => ({
    position: new THREE.Vector3(...DEFAULT_CAMERA.pos),
    target: new THREE.Vector3(...DEFAULT_CAMERA.target),
    distance: 1,
  }), []);
  const zoomTarget = useRef(null);
  const fitHandled = useRef(false);
  const viewportRef = useRef(null);
  const [fitRequest, setFitRequest] = useState(0);
  const motionPreference = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)'), []);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!cameraBookmark || !ready || !controls) return;
    return () => {
      cameraBookmark.current = manualFraming.current
        ? { position: controls.object.position.toArray(), target: controls.target.toArray() }
        : null;
    };
  }, [ready, cameraBookmark]);

  function updateGlass() {
    const controls = controlsRef.current;
    if (!controls || !viewportRef.current) return;
    const ratio = controls.getDistance() / fittedView.distance;
    const proximity = 1 - THREE.MathUtils.smoothstep(ratio, 0.25, 1);
    viewportRef.current.style.setProperty('--viewer-proximity', proximity.toFixed(3));
  }

  function fitModel() {
    fitHandled.current = true;
    setFitRequest((n) => n + 1);
  }

  const requestZoom = useCallback((factor) => {
    const controls = controlsRef.current;
    if (!controls || !sceneReady.current) return;
    manualFraming.current = true;
    isTransitioningRef.current = false;
    fitHandled.current = false;
    const start = zoomTarget.current ?? controls.getDistance();
    zoomTarget.current = THREE.MathUtils.clamp(start * factor, controls.minDistance, controls.maxDistance);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    let gestureScale = null;
    let touchCount = 0;
    function wheel(event) {
      if (!sceneReady.current || !event.deltaY) return;
      event.preventDefault();
      event.stopPropagation();
      // A trackpad may also send a ctrl-wheel during a native gesture.
      if (event.ctrlKey && gestureScale !== null) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
      const sensitivity = event.ctrlKey ? 0.009 : 0.0015;
      const logDistance = THREE.MathUtils.clamp(event.deltaY * unit * sensitivity, -2, 2);
      viewport.focus({ preventScroll: true });
      requestZoom(Math.exp(logDistance));
    }
    function countTouches(event) {
      touchCount = event.targetTouches.length;
    }
    function startGesture(event) {
      if (!sceneReady.current) return;
      event.preventDefault();
      gestureScale = event.scale || 1;
      viewport.focus({ preventScroll: true });
    }
    function changeGesture(event) {
      if (gestureScale === null) return;
      event.preventDefault();
      if (!(event.scale > 0)) return;
      // Safari trackpads report cumulative scale. Direct finger pinches are
      // already handled by OrbitControls through the touch pointers.
      if (touchCount === 0) requestZoom(gestureScale / event.scale);
      gestureScale = event.scale;
    }
    function endGesture(event) {
      if (gestureScale === null) return;
      event.preventDefault();
      gestureScale = null;
    }
    const listeners = [
      ['wheel', wheel], ['gesturestart', startGesture],
      ['gesturechange', changeGesture], ['gestureend', endGesture],
    ];
    for (const [name, handler] of listeners) {
      viewport.addEventListener(name, handler, { capture: true, passive: false });
    }
    const touches = ['touchstart', 'touchend', 'touchcancel'];
    for (const name of touches) viewport.addEventListener(name, countTouches, { capture: true, passive: true });
    return () => {
      for (const [name, handler] of listeners) viewport.removeEventListener(name, handler, true);
      for (const name of touches) viewport.removeEventListener(name, countTouches, true);
    };
  }, [requestZoom]);

  const selectedPart = useMemo(
    () => PC_PARTS.find((p) => p.id === selectedPartId) || null,
    [selectedPartId]
  );

  const isLight = theme === 'light';
  const [palette, setPalette] = useState(() => viewerPalette(isLight));
  useEffect(() => { setPalette(viewerPalette(isLight)); }, [isLight]);

  return <>
    <div
      ref={viewportRef}
      className="tv-canvas-wrap viewer-canvas"
      data-cable-inspection={viewMode === 'isolated' && selectedPartId === 'cables' ? '' : undefined}
      dir="ltr"
      role="group"
      aria-label="نمای سه‌بعدی"
      aria-busy={!ready}
      tabIndex={-1}
      onKeyDown={(event) => {
        const controls = controlsRef.current;
        if (event.key !== 'Escape' || !controls || fitHandled.current || !manualFraming.current) return;
        // Rotation and panning can move the picture without changing its scale.
        const tolerance = fittedView.distance * 0.005;
        if (zoomTarget.current === null && controls.object.position.distanceTo(fittedView.position) <= tolerance &&
            controls.target.distanceTo(fittedView.target) <= tolerance) return;
        event.preventDefault();
        event.stopPropagation();
        fitModel();
      }}
    >
      <Canvas
        frameloop={rendering ? (ready ? 'always' : 'demand') : 'never'}
        shadows
        dpr={[1, 2]}
        camera={{ position: DEFAULT_CAMERA.pos, fov: 36, near: 0.01, far: 30 }}
        gl={{ alpha: true, antialias: true, toneMappingExposure: isLight ? 1.08 : 1.18 }}
      >
        <ambientLight intensity={isLight ? 1.15 : 0.95} />
        <directionalLight
          position={[2.5, 4.0, 2.5]}
          intensity={2.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0001}
        />
        <directionalLight
          position={[-2.5, 2.0, -1.5]}
          intensity={1.1}
          color={isLight ? '#fff8eb' : '#d8e2dc'}
        />
        <Suspense fallback={null}>
          {/* Potsdamer Platz HDRI by Greg Zaal / Poly Haven, CC0. */}
          <Environment files={LIGHTING_FILE} environmentIntensity={isLight ? 0.85 : 0.7} />

          <PCModel
            palette={palette}
            selectedPartId={selectedPartId}
            onSelectPart={onSelectPart}
            onGridLabelMount={onGridLabelMount}
            explodeAmount={spread}
            subExplode={subExplode}
            fansSpinning={fansSpinning}
            motionPreference={motionPreference}
            fanSpeedMultiplier={fanSpeedMultiplier}
            rgbEnabled={rgbEnabled}
            doorOpen={doorOpen}
            cablesUnplugged={cablesUnplugged}
            socketOpen={socketOpen}
            hideCaseShell={hideCaseShell}
            viewMode={viewMode}
            showGridLabels={showGridLabels}
            inspection={viewMode === 'inCase' ? null : customCamera}
            onModelDrawn={markReady}
          />

          <ContactShadows
            position={[0, -0.002, 0]}
            opacity={isLight ? 0.35 : 0.65}
            scale={3.5}
            blur={2.2}
            far={1.2}
          />

          <Grid
            position={[0, -0.003, 0]}
            args={[6, 6]}
            cellSize={0.08}
            cellThickness={0.6}
            cellColor={palette.cell}
            sectionSize={0.4}
            sectionThickness={1.1}
            sectionColor={palette.section}
            fadeDistance={3.6}
            fadeStrength={1.5}
          />
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          enabled={ready}
          target={DEFAULT_CAMERA.target}
          onChange={updateGlass}
          enableDamping
          dampingFactor={0.07}
          minDistance={0.11}
          maxDistance={2.8}
          maxPolarAngle={Math.PI / 2 + 0.35}
          onStart={() => {
            manualFraming.current = true;
            zoomTarget.current = null;
            fitHandled.current = false;
            viewportRef.current?.focus({ preventScroll: true });
            isTransitioningRef.current = false;
          }}
        />

        <CameraRig
          selectedPart={selectedPart}
          selectedSubpartId={selectedSubpartId}
          manualFraming={manualFraming}
          explodeAmount={spread}
          subExplode={subExplode}
          socketOpen={socketOpen}
          viewMode={viewMode}
          customCamera={customCamera}
          controlsRef={controlsRef}
          isTransitioningRef={isTransitioningRef}
          fittedView={fittedView}
          zoomTarget={zoomTarget}
          motionPreference={motionPreference}
          viewportRef={viewportRef}
          sceneReady={sceneReady}
          cameraBookmark={cameraBookmark}
          resetView={resetView}
          fitRequest={fitRequest}
        />
      </Canvas>
      <div className="viewer-zoom-bar" dir="rtl">
        <div className="viewer-zoom-buttons" role="group" aria-label="اندازه‌ی مدل">
          <button type="button" disabled={!ready} aria-label="نزدیک‌تر" title="نزدیک‌تر" onClick={() => requestZoom(0.8)}><Plus size={16} /></button>
          <button type="button" disabled={!ready} aria-label="دورتر" title="دورتر" onClick={() => requestZoom(1.25)}><Minus size={16} /></button>
          <button
            className="viewer-fit"
            disabled={!ready}
            type="button"
            aria-label="جا دادن مدل در کادر"
            aria-keyshortcuts="Escape"
            title="نمای کامل (Esc)"
            onClick={fitModel}
          >
            <Maximize size={15} />
            <span>نمای کامل</span>
          </button>
        </div>
      </div>
    </div>
    {!ready && <ViewerLoading />}
  </>;
}
