// Capture one short, mono clip in memory. The output bus stays silent.
class TwoSecondCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.samples = new Float32Array(Math.round(sampleRate * 2));
    this.peaks = new Float32Array(64);
    this.written = 0;
    this.lastBar = -1;
  }

  process(inputs) {
    const input = inputs[0]?.[0];
    if (!input?.length) return true;
    const count = Math.min(input.length, this.samples.length - this.written);
    for (let i = 0; i < count; i++) {
      const index = this.written++;
      const bar = Math.floor(index * this.peaks.length / this.samples.length);
      this.samples[index] = input[i];
      this.peaks[bar] = Math.max(this.peaks[bar], Math.abs(input[i]));
    }
    if (this.written === this.samples.length) {
      this.port.postMessage({ samples: this.samples, rate: sampleRate }, [this.samples.buffer]);
      return false;
    }
    const bar = Math.floor(this.written * this.peaks.length / this.samples.length);
    if (bar !== this.lastBar) {
      this.lastBar = bar;
      this.port.postMessage({ peaks: this.peaks, seconds: this.written / sampleRate });
    }
    return true;
  }
}
registerProcessor('parsa-two-seconds', TwoSecondCapture);
