import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateImage, getImageHistory } from '../services/imageService';

const SAVED_KEY = 'create-ai:saved-images';

function readSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export default function useImageGenerator() {
  const [prompt, setPrompt] = useState('');
  const [postContent, setPostContent] = useState('');
  const [platform, setPlatform] = useState('instagram');
  const [imageSize, setImageSize] = useState('1:1');
  const [textOnImage, setTextOnImage] = useState(true);
  const [imageText, setImageText] = useState('');

  const [status, setStatus] = useState('idle');
  const [generationStage, setGenerationStage] = useState('');
  const [promptResult, setPromptResult] = useState(null);
  const [image, setImage] = useState(null);
  const [error, setError] = useState(null);
  const [promptError, setPromptError] = useState('');
  const [imageTextError, setImageTextError] = useState('');

  const [savedImages, setSavedImages] = useState(readSaved);

  const [history, setHistory] = useState([]);
  const [historyStatus, setHistoryStatus] = useState('idle');
  const [historyError, setHistoryError] = useState(null);
  const [historyPagination, setHistoryPagination] = useState(null);

  const promptInputRef = useRef(null);
  const imageTextInputRef = useRef(null);
  const abortRef = useRef(null);
  const historyAbortRef = useRef(null);
  const isGeneratingRef = useRef(false);
  const focusTimerRef = useRef(null);

  const canGenerate = useMemo(() => Boolean(prompt.trim()), [prompt]);

  const isSaved = useMemo(
    () => Boolean(image && savedImages.some((s) => s.url === image.url)),
    [image, savedImages]
  );

  const fetchHistory = useCallback(async ({ page = 1, limit = 20 } = {}) => {
    historyAbortRef.current?.abort();
    const controller = new AbortController();
    historyAbortRef.current = controller;

    setHistoryStatus('loading');
    setHistoryError(null);
    try {
      const { images, pagination } = await getImageHistory({ page, limit }, controller.signal);
      if (controller.signal.aborted) return;
      setHistory(images);
      setHistoryPagination(pagination);
      setHistoryStatus('success');
    } catch (err) {
      if (err.name === 'AbortError' || err.code === 'ERR_CANCELED') return;
      setHistoryError({
        code: err.code || 'HISTORY_FAILED',
        message: err.message || 'Could not load your image history.',
      });
      setHistoryStatus('error');
    }
  }, []);

  const generate = useCallback(async () => {
    if (isGeneratingRef.current) return;

    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) {
      setPromptError('Please describe the image you want to create.');
      promptInputRef.current?.focus();
      return;
    }
    setPromptError('');
    setImageTextError('');

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    isGeneratingRef.current = true;

    setStatus('loading');
    setGenerationStage('Queued — sending your request…');
    setError(null);
    setPromptResult(null);
    setImage(null);
    try {
      const result = await generateImage(trimmedPrompt, controller.signal, (event) => {
        if (event?.stage === 'generating') {
          setGenerationStage('Generating your image with AI — enhancement, FLUX rendering, upload…');
        }
      });
      setPromptResult(result);
      setImage({
        url: result.imageUrl,
        prompt: result.originalPrompt,
        metadata: { width: result.width, height: result.height, format: result.format },
        platform,
        imageSize,
        textOnImage,
        imageText,
        publicId: result.publicId,
        id: result.id,
        createdAt: result.createdAt,
      });
      setStatus('success');
      setHistory((prev) => {
        if (result.id && prev.some((item) => item.id === result.id)) return prev;
        return [result, ...prev];
      });
      setHistoryPagination((prev) =>
        prev ? { ...prev, total: (prev.total ?? prev.images?.length ?? 0) + 1 } : prev
      );
      setHistoryStatus((prev) => (prev === 'idle' ? 'success' : prev));
    } catch (err) {
      if (err.name === 'AbortError' || err.code === 'ERR_CANCELED') return;
      setError({
        code: err.code || 'GENERATE_FAILED',
        message: err.message || 'Something went wrong while generating your image.',
      });
      setStatus('error');
    } finally {
      isGeneratingRef.current = false;
      setGenerationStage('');
    }
  }, [prompt, platform, imageSize, textOnImage, imageText]);

  const toggleSave = useCallback(() => {
    if (!image) return;
    setSavedImages((prev) => {
      const exists = prev.some((s) => s.url === image.url);
      const next = exists
        ? prev.filter((s) => s.url !== image.url)
        : [
            {
              url: image.url,
              prompt: image.prompt,
              platform: image.platform,
              imageSize: image.imageSize,
              textOnImage: image.textOnImage,
              imageText: image.imageText,
              savedAt: new Date().toISOString(),
            },
            ...prev,
          ];
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
      }
      return next;
    });
  }, [image]);

  const selectHistoryImage = useCallback(
    (item) => {
      if (!item?.imageUrl) return;
      abortRef.current?.abort();
      isGeneratingRef.current = false;
      setPromptResult(item);
      setImage({
        url: item.imageUrl,
        prompt: item.originalPrompt,
        metadata: { width: item.width, height: item.height, format: item.format },
        platform,
        imageSize,
        textOnImage: false,
        imageText: '',
        publicId: item.publicId,
        id: item.id,
        createdAt: item.createdAt,
      });
      setError(null);
      setStatus('success');
      document
        .getElementById('generated-image')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [platform, imageSize]
  );

  const editPrompt = useCallback(() => {
    promptInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    clearTimeout(focusTimerRef.current);
    focusTimerRef.current = setTimeout(() => promptInputRef.current?.focus({ preventScroll: true }), 450);
  }, []);

  const handlePromptChange = useCallback((value) => {
    setPrompt(value);
    if (value.trim()) setPromptError('');
  }, []);

  const handleImageTextChange = useCallback((value) => {
    setImageText(value);
    if (value.trim()) setImageTextError('');
  }, []);

  useEffect(() => {
    fetchHistory();
    return () => {
      abortRef.current?.abort();
      historyAbortRef.current?.abort();
      clearTimeout(focusTimerRef.current);
    };
  }, [fetchHistory]);

  return {
    prompt,
    setPrompt: handlePromptChange,
    postContent,
    setPostContent,
    platform,
    setPlatform,
    imageSize,
    setImageSize,
    textOnImage,
    setTextOnImage,
    imageText,
    setImageText: handleImageTextChange,
    status,
    generationStage,
    promptResult,
    image,
    error,
    promptError,
    imageTextError,
    canGenerate,
    isSaved,
    savedCount: savedImages.length,
    history,
    historyStatus,
    historyError,
    historyPagination,
    isHistoryLoading: historyStatus === 'loading',
    generate,
    fetchHistory,
    refreshHistory: fetchHistory,
    selectHistoryImage,
    toggleSave,
    editPrompt,
    promptInputRef,
    imageTextInputRef,
    isLoading: status === 'loading',
  };
}
