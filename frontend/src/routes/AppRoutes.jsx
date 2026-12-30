import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Home from '../pages/Home';
import PageLoader from '../components/common/Loader';
import { useAuth } from '../context/AuthContext.jsx';

const PostGenerator = lazy(() => import('../pages/PostGenerator.jsx'));
const CaptionGenerator = lazy(() => import('../pages/CaptionGenerator.jsx'));
const ImageGenerator = lazy(() => import('../pages/ImageGenerator.jsx'));
const HashtagGenerator = lazy(() => import('../pages/HashtagGenerator.jsx'));
const PostRewriter = lazy(() => import('../pages/PostRewriter.jsx'));
const PostIdeasGenerator = lazy(() => import('../pages/PostIdeasGenerator.jsx'));
const AuthPage = lazy(() => import('../pages/AuthPage.jsx'));
const ContactPage = lazy(() => import('../pages/ContactPage.jsx'));

function ScrollManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function PageSessionTracker() {
  const { pathname } = useLocation();
  const { recordPageVisit } = useAuth();

  useEffect(() => {
    recordPageVisit(pathname, document.title || 'Create AI');
  }, [pathname, recordPageVisit]);

  return null;
}

export default function AppRoutes() {
  return (
    <>
      <ScrollManager />
      <PageSessionTracker />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/signin"
          element={
            <Suspense fallback={<PageLoader label="Loading Sign In…" />}>
              <AuthPage defaultMode="signin" />
            </Suspense>
          }
        />
        <Route
          path="/signup"
          element={
            <Suspense fallback={<PageLoader label="Loading Sign Up…" />}>
              <AuthPage defaultMode="signup" />
            </Suspense>
          }
        />
        <Route path="/auth" element={<Navigate to="/signin" replace />} />
        <Route
          path="/contact"
          element={
            <Suspense fallback={<PageLoader label="Loading Contact…" />}>
              <ContactPage />
            </Suspense>
          }
        />
        <Route
          path="/post-generator"
          element={
            <Suspense fallback={<PageLoader label="Loading Post Generator…" />}>
              <PostGenerator />
            </Suspense>
          }
        />
        <Route
          path="/caption-generator"
          element={
            <Suspense fallback={<PageLoader label="Loading Caption Generator…" />}>
              <CaptionGenerator />
            </Suspense>
          }
        />
        <Route
          path="/image-generator"
          element={
            <Suspense fallback={<PageLoader label="Loading Image Generator…" />}>
              <ImageGenerator />
            </Suspense>
          }
        />
        <Route
          path="/hashtag-generator"
          element={
            <Suspense fallback={<PageLoader label="Loading Hashtag Generator…" />}>
              <HashtagGenerator />
            </Suspense>
          }
        />
        <Route
          path="/post-rewriter"
          element={
            <Suspense fallback={<PageLoader label="Loading Post Rewriter…" />}>
              <PostRewriter />
            </Suspense>
          }
        />
        <Route
          path="/post-ideas-generator"
          element={
            <Suspense fallback={<PageLoader label="Loading Post Ideas Generator…" />}>
              <PostIdeasGenerator />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
