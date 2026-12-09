import { useEffect, useState } from 'react';

// Pause a Canvas when it is off-screen so the GPU only works where you look.
export default function useInViewport(ref, rootMargin = '100px') {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return visible;
}
