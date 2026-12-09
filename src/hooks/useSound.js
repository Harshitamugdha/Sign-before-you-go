import { useSyncExternalStore } from 'react';
import { sound } from '../lib/audio';

export default function useSound() {
  return useSyncExternalStore(sound.subscribe, () => sound.enabled, () => false);
}
