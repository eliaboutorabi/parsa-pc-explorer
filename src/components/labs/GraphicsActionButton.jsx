import React from 'react';

// Keep the reader's place when the last step or a reset makes this button unavailable.
export default function GraphicsActionButton({ disabled, onClick, ...props }) {
  return <button type="button" {...props} aria-disabled={disabled} tabIndex={disabled ? -1 : undefined}
    onClick={disabled ? undefined : onClick} />;
}
