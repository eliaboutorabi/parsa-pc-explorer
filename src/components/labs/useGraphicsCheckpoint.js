import { useTabCheckpoint } from '../useTabCheckpoint';

export function useGraphicsCheckpoint(name, initialValue, isValid) {
  return useTabCheckpoint('parsa.graphics.' + name, initialValue, isValid);
}
