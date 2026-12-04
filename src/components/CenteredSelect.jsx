import React from 'react';
import { ChevronDown } from 'lucide-react';

export default function CenteredSelect({ children, ...props }) {
  return (
    <span className="pw-select-wrap">
      <select {...props}>{children}</select>
      <ChevronDown size={15} aria-hidden="true" />
    </span>
  );
}
