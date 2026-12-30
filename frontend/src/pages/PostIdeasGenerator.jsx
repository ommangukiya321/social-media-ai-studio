import MainLayout from '../components/layout/MainLayout.jsx';
import PostIdeasGeneratorHeader from '../components/post-ideas-generator/PostIdeasGeneratorHeader.jsx';
import PostIdeasGeneratorForm from '../components/post-ideas-generator/PostIdeasGeneratorForm.jsx';
import PostIdeasResults from '../components/post-ideas-generator/PostIdeasResults.jsx';
import usePostIdeasGenerator from '../hooks/usePostIdeasGenerator.js';
import useReveal from '../hooks/useReveal.js';
import GenerationHistory from '../components/common/GenerationHistory.jsx';
import { getIdeasHistory } from '../services/geminiServices.js';
import '../post-generator.css';
import '../caption-generator.css';
import '../post-ideas-generator.css';
import '../banner3d.css';

export default function PostIdeasGenerator() {
  const generator = usePostIdeasGenerator();
  const formReveal = useReveal(0.1);
  const resultsReveal = useReveal(0.08);

  return (
    <MainLayout>
      <div className="mx-auto w-full max-w-[1180px] px-4 pb-14 pt-6 sm:px-7 sm:pt-8">
        <PostIdeasGeneratorHeader />
        <div className="mt-9 space-y-12">
          <div ref={formReveal} className="reveal-3d">
            <PostIdeasGeneratorForm generator={generator} />
          </div>
          <div ref={resultsReveal} className="reveal-3d">
            <PostIdeasResults generator={generator} />
          </div>
          <GenerationHistory
            title="Ideas History"
            fetchPage={async (page, limit, signal) => {
              const data = await getIdeasHistory({ page, limit }, signal);
              return { items: data?.ideas ?? [], pagination: data?.pagination };
            }}
            renderItem={(item) => (item.ideas || []).map((idea) => (typeof idea === 'string' ? idea : idea.title)).filter(Boolean).join(' · ')}
          />
        </div>
      </div>
    </MainLayout>
  );
}
