import { useEffect, useState } from 'react';

export function stageForElapsed(seconds) {
  if (seconds < 2) return 'Queued — sending your request…';
  if (seconds < 15) return 'Generating with AI…';
  if (seconds < 45) return 'Still generating — the AI model is working…';
  return 'Taking longer than usual — hang tight…';
}

export default function useGenerationProgress(active, externalStage = '') {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!active) {
      setElapsed(0);
      return undefined;
    }
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);
    return () => window.clearInterval(timer);
  }, [active]);

  return {
    elapsedSeconds: elapsed,
    stage: externalStage || (active ? stageForElapsed(elapsed) : ''),
  };
}
