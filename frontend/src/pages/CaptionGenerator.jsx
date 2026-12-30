import MainLayout from '../components/layout/MainLayout.jsx';
import CaptionGeneratorHeader from '../components/caption-generator/CaptionGeneratorHeader.jsx';
import CaptionGeneratorForm from '../components/caption-generator/CaptionGeneratorForm.jsx';
import CaptionResults from '../components/caption-generator/CaptionResults.jsx';
import useCaptionGenerator from '../hooks/useCaptionGenerator.js';
import GenerationHistory from '../components/common/GenerationHistory.jsx';
import { getCaptionHistory } from '../services/geminiServices.js';
import '../post-generator.css';
import '../caption-generator.css';
import '../banner3d.css';

export default function CaptionGenerator() {
  const generator = useCaptionGenerator();

  return (
    <MainLayout>
      <div className="mx-auto w-full max-w-[1180px] px-4 pb-14 pt-6 sm:px-7 sm:pt-8">
        <CaptionGeneratorHeader />
        <div className="mt-9 space-y-12">
          <CaptionGeneratorForm generator={generator} />
          <CaptionResults generator={generator} />
          <GenerationHistory
            title="Caption History"
            fetchPage={async (page, limit, signal) => {
              const data = await getCaptionHistory({ page, limit }, signal);
              return { items: data?.captions ?? [], pagination: data?.pagination };
            }}
            renderItem={(item) => (item.captions || []).join(' · ')}
          />
        </div>
      </div>
    </MainLayout>
  );
}
