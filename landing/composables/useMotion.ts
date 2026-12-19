export function useMotion() {
  const paused = useState<boolean>('cmul-life-motion-paused', () => false);
  function toggleMotion(): void {
    paused.value = !paused.value;
  }
  return { paused, toggleMotion };
}
