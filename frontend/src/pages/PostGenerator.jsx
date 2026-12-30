import MainLayout from '../components/layout/MainLayout.jsx';
import PostGeneratorHeader from '../components/post-generator/PostGeneratorHeader.jsx';
import PostGeneratorForm from '../components/post-generator/PostGeneratorForm.jsx';
import PostPreview from '../components/post-generator/PostPreview.jsx';
import usePostGenerator from '../hooks/usePostGenerator.js';
import GenerationHistory from '../components/common/GenerationHistory.jsx';
import { getPostHistory } from '../services/postGeneratorService.js';
import '../post-generator.css';
import '../banner3d.css';

export default function PostGenerator() {
  const generator = usePostGenerator();

  return (
    <MainLayout>
      <div className="mx-auto w-full max-w-[1180px] px-4 pb-14 pt-6 sm:px-7 sm:pt-8">
        <PostGeneratorHeader />
        <div className="mt-6 space-y-7">
          <PostGeneratorForm generator={generator} />
          <PostPreview generator={generator} />
          <GenerationHistory
            title="Post History"
            fetchPage={async (page, limit, signal) => {
              const data = await getPostHistory({ page, limit }, signal);
              return { items: data?.posts ?? [], pagination: data?.pagination };
            }}
            renderItem={(item) => item.content || ''}
          />
        </div>
      </div>
    </MainLayout>
  );
}
