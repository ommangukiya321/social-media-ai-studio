import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Features from '../components/Features';
import HomePostImage from '../components/HomePostImage';
import { FEATURES, findFeatureByTitle } from '../components/featuresData';
import HowItWorks from '../components/HowItWorks';
import Statistics from '../components/Statistics';
import Testimonials from '../components/Testimonials';
import CTA from '../components/CTA';
import Footer from '../components/Footer';
import ToolModal from '../components/ToolModal';

export default function Home() {
  const [tool, setTool] = useState(null);
  const [autoRun, setAutoRun] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!location.hash) return undefined;
    const t = setTimeout(() => {
      document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
    return () => clearTimeout(t);
  }, [location.hash]);

  const openPostGenerator = useCallback(() => navigate('/post-generator'), [navigate]);

  const openCaptionGenerator = useCallback(() => navigate('/caption-generator'), [navigate]);

  const openImageGenerator = useCallback(() => navigate('/image-generator'), [navigate]);

  const openHashtagGenerator = useCallback(() => navigate('/hashtag-generator'), [navigate]);

  const openPostRewriter = useCallback(() => navigate('/post-rewriter'), [navigate]);

  const openPostIdeasGenerator = useCallback(() => navigate('/post-ideas-generator'), [navigate]);

  const openTool = useCallback(
    (feature) => {
      if (feature.id === 'post-generator') {
        openPostGenerator();
        return;
      }
      if (feature.id === 'caption-generator') {
        openCaptionGenerator();
        return;
      }
      if (feature.id === 'hashtag-generator') {
        openHashtagGenerator();
        return;
      }
      if (feature.id === 'post-rewriter') {
        openPostRewriter();
        return;
      }
      if (feature.id === 'post-ideas') {
        openPostIdeasGenerator();
        return;
      }
      if (feature.id === 'image-generator') {
        openImageGenerator();
        return;
      }
      setTool(feature);
      setAutoRun(false);
    },
    [openPostGenerator, openCaptionGenerator, openHashtagGenerator, openPostRewriter, openPostIdeasGenerator, openImageGenerator]
  );

  const openDemo = useCallback(() => {
    setTool(FEATURES[0]);
    setAutoRun(true);
  }, []);

  const closeTool = useCallback(() => {
    setTool(null);
    setAutoRun(false);
  }, []);

  const openToolByTitle = useCallback(
    (title) => {
      if (title === 'Post Generator') {
        openPostGenerator();
        return;
      }
      if (title === 'Caption Generator') {
        openCaptionGenerator();
        return;
      }
      if (title === 'Image Generator') {
        openImageGenerator();
        return;
      }
      if (title === 'Hashtag Generator') {
        openHashtagGenerator();
        return;
      }
      if (title === 'Post Rewriter') {
        openPostRewriter();
        return;
      }
      if (title === 'Post Ideas Generator') {
        openPostIdeasGenerator();
        return;
      }
      const f = findFeatureByTitle(title);
      if (f) openTool(f);
    },
    [openPostGenerator, openCaptionGenerator, openImageGenerator, openHashtagGenerator, openPostRewriter, openPostIdeasGenerator, openTool]
  );

  return (
    <>
      <Navbar />
      <main>
        <Hero onWatchDemo={openDemo} />
        <Features onTry={openTool} />
        <HomePostImage onTry={openImageGenerator} />
        <HowItWorks />
        <Statistics />
        <Testimonials />
        <CTA />
      </main>
      <Footer onTool={openToolByTitle} />
      {tool && <ToolModal key={`${tool.id}-${autoRun ? 'demo' : 'manual'}`} feature={tool} autoRun={autoRun} onClose={closeTool} />}
    </>
  );
}
