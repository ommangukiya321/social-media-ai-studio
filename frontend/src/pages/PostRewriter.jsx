import MainLayout from '../components/layout/MainLayout.jsx';
import PostRewriterHeader from '../components/post-rewriter/PostRewriterHeader.jsx';
import PostRewriterForm from '../components/post-rewriter/PostRewriterForm.jsx';
import PostRewriterResults from '../components/post-rewriter/PostRewriterResults.jsx';
import usePostRewriter from '../hooks/usePostRewriter.js';
import useReveal from '../hooks/useReveal.js';
import GenerationHistory from '../components/common/GenerationHistory.jsx';
import { getRewriterHistory } from '../services/geminiServices.js';
import '../post-generator.css';
import '../caption-generator.css';
import '../post-rewriter.css';
import '../banner3d.css';

export default function PostRewriter() {
  const rewriter = usePostRewriter();
  const formReveal = useReveal(0.1);
  const resultsReveal = useReveal(0.08);

  return (
    <MainLayout>
      <div className="mx-auto w-full max-w-[1180px] px-4 pb-14 pt-6 sm:px-7 sm:pt-8">
        <PostRewriterHeader />
        <div className="mt-9 space-y-12">
          <div ref={formReveal} className="reveal-3d">
            <PostRewriterForm generator={rewriter} />
          </div>
          <div ref={resultsReveal} className="reveal-3d">
            <PostRewriterResults generator={rewriter} />
          </div>
          <GenerationHistory
            title="Rewrite History"
            fetchPage={async (page, limit, signal) => {
              const data = await getRewriterHistory({ page, limit }, signal);
              return { items: data?.variations ?? [], pagination: data?.pagination };
            }}
            renderItem={(item) => (item.variations || []).join(' · ')}
          />
        </div>
      </div>
    </MainLayout>
  );
}
