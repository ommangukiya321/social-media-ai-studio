import MainLayout from '../components/layout/MainLayout.jsx';
import ImageGeneratorHeader from '../components/image-generator/ImageGeneratorHeader.jsx';
import ImageGeneratorForm from '../components/image-generator/ImageGeneratorForm.jsx';
import GeneratedImage from '../components/image-generator/GeneratedImage.jsx';
import ImageGallery from '../components/image-generator/ImageGallery.jsx';
import useImageGenerator from '../hooks/useImageGenerator.js';
import '../post-generator.css';
import '../image-generator.css';
import '../banner3d.css';

export default function ImageGenerator() {
  const generator = useImageGenerator();

  return (
    <MainLayout>
      <div className="mx-auto w-full max-w-[1180px] px-4 pb-14 pt-6 sm:px-7 sm:pt-8">
        <ImageGeneratorHeader />
        <div className="mt-8 space-y-12">
          <ImageGeneratorForm generator={generator} />
          <GeneratedImage generator={generator} />
          <ImageGallery generator={generator} />
        </div>
      </div>
    </MainLayout>
  );
}
