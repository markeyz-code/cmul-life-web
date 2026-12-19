let progressInstalled = false;

export function usePageProgress() {
  const progress = useState<number>('cmul-life-page-progress', () => 0);

  if (import.meta.client && !progressInstalled) {
    progressInstalled = true;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };
    onMounted(() => {
      update();
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
    });
    onBeforeUnmount(() => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    });
  }

  return progress;
}
