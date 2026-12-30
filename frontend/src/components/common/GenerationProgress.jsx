import useGenerationProgress from '../../hooks/useGenerationProgress.js';

export default function GenerationProgress({ active, stageLabel = '' }) {
  const { elapsedSeconds, stage } = useGenerationProgress(active, stageLabel);
  if (!active) return null;
  return (
    <p className="pg-generation-progress" role="status" aria-live="polite">
      {stage} ({elapsedSeconds}s)
    </p>
  );
}
