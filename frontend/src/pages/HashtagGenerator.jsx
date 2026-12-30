import MainLayout from '../components/layout/MainLayout.jsx';
import HashtagGeneratorHeader from '../components/hashtag-generator/HashtagGeneratorHeader.jsx';
import HashtagGeneratorForm from '../components/hashtag-generator/HashtagGeneratorForm.jsx';
import HashtagResults from '../components/hashtag-generator/HashtagResults.jsx';
import useHashtagGenerator from '../hooks/useHashtagGenerator.js';
import GenerationHistory from '../components/common/GenerationHistory.jsx';
import { getHashtagHistory } from '../services/geminiServices.js';
import '../post-generator.css';
import '../hashtag-generator.css';
import '../banner3d.css';

function BottomWave() {
  return (
    <div className="hg-bottom-wave" aria-hidden="true">
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
        <defs>
          <linearGradient id="hgWaveGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#053FA8" />
            <stop offset="0.55" stopColor="#075BFA" />
            <stop offset="1" stopColor="#2684FF" />
          </linearGradient>
        </defs>
        <path
          d="M0 72 C240 22 480 112 720 72 C960 32 1200 102 1440 58 L1440 120 L0 120 Z"
          fill="url(#hgWaveGrad)"
        />
        <path
          d="M0 92 C260 48 520 124 780 90 C1020 60 1220 112 1440 82 L1440 120 L0 120 Z"
          fill="#04123F"
          opacity="0.35"
        />
      </svg>
    </div>
  );
}

export default function HashtagGenerator() {
  const generator = useHashtagGenerator();

  return (
    <MainLayout>
      <div className="mx-auto w-full max-w-[1180px] px-4 pb-10 pt-6 sm:px-7 sm:pt-8">
        <HashtagGeneratorHeader />
        <div className="mt-6 space-y-7">
          <HashtagGeneratorForm generator={generator} />
          <HashtagResults generator={generator} />
          <GenerationHistory
            title="Hashtag History"
            fetchPage={async (page, limit, signal) => {
              const data = await getHashtagHistory({ page, limit }, signal);
              return { items: data?.hashtags ?? [], pagination: data?.pagination };
            }}
            renderItem={(item) => (item.hashtags || []).join(' ')}
          />
        </div>
        <BottomWave />
      </div>
    </MainLayout>
  );
}
