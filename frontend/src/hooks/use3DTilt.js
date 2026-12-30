import { useCallback, useEffect, useRef, useState } from 'react';

export default function use3DTilt({ max = 9 } = {}) {
  const ref = useRef(null);
  const frameRef = useRef(0);
  const pendingRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setEnabled(fine && !reduced);
    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  const onPointerMove = useCallback(
    (e) => {
      if (!enabled) return;
      pendingRef.current = { clientX: e.clientX, clientY: e.clientY };
      if (frameRef.current) return;
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = 0;
        const el = ref.current;
        const point = pendingRef.current;
        if (!el || !point) return;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = Math.min(1, Math.max(0, (point.clientX - rect.left) / rect.width));
        const py = Math.min(1, Math.max(0, (point.clientY - rect.top) / rect.height));
        setTilt({
          rx: Number(((0.5 - py) * 2 * max).toFixed(2)),
          ry: Number(((px - 0.5) * 2 * max).toFixed(2)),
          gx: Number((px * 100).toFixed(1)),
          gy: Number((py * 100).toFixed(1)),
        });
      });
    },
    [enabled, max],
  );

  const onPointerLeave = useCallback(() => {
    pendingRef.current = null;
    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  }, []);

  return { ref, tilt, handlers: { onPointerMove, onPointerLeave } };
}
