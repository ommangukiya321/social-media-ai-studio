import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useImageUpload from './useImageUpload.js';
import { generateCaptionsApi } from '../services/geminiServices.js';
import { generateHashtags } from '../components/caption-generator/captionEngine.js';

const SAVED_KEY = 'create-ai:saved-captions';

export const DEFAULT_CAPTION_ADVANCED = {
  keywords: '',
  audience: '',
  callToAction: 'none',
  includeHashtags: false,
};

const EXAMPLE_CAPTIONS = [
  'Good vibes only! ☀️ Life is better with a beautiful sunset. 💙',
  'Sunset + Smiles = Perfect Day ❤️',
  'Nature speaks louder than words 🌿 Just enjoy the view!',
  'Chasing sunsets and good vibes ☀️ Life is beautiful!',
  'Another beautiful day, another reason to smile 😊 Stay happy, blessed!',
];

function readSavedCaptions() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((s) => s && typeof s.text === 'string') : [];
  } catch {
    return [];
  }
}

function persistSavedCaptions(next) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  } catch {
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }
}

function downloadTextFile(filename, content) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 800);
}

let idCounter = 0;
function toCaptionItems(texts) {
  idCounter += 1;
  return texts.map((text, i) => ({ id: `c-${idCounter}-${i}`, text }));
}

export default function useCaptionGenerator() {
  const upload = useImageUpload();

  const [description, setDescription] = useState('');
  const [platform, setPlatform] = useState('instagram');
  const [tone, setTone] = useState('friendly');
  const [language, setLanguage] = useState('en');
  const [length, setLength] = useState('medium');
  const [emoji, setEmoji] = useState('with');
  const [style, setStyle] = useState('creative');
  const [advanced, setAdvanced] = useState(DEFAULT_CAPTION_ADVANCED);

  const [status, setStatus] = useState('success');
  const [initialCaptions] = useState(() => toCaptionItems(EXAMPLE_CAPTIONS));
  const [captions, setCaptions] = useState(initialCaptions);
  const [selectedId, setSelectedId] = useState(initialCaptions[0]?.id || null);
  const [copiedId, setCopiedId] = useState(null);
  const [hashtags, setHashtags] = useState([]);
  const [showHashtags, setShowHashtags] = useState(false);
  const [savedCaptions, setSavedCaptions] = useState(readSavedCaptions);
  const [apiError, setApiError] = useState('');

  const abortRef = useRef(null);
  const copyTimerRef = useRef(null);
  const resultsRef = useRef(null);

  const payload = useMemo(
    () => ({
      description: description.trim(),
      platform,
      tone,
      language,
      length,
      emoji,
      style,
      keywords: advanced.keywords.trim(),
      audience: advanced.audience.trim(),
      callToAction: advanced.callToAction,
      includeHashtags: advanced.includeHashtags,
    }),
    [description, platform, tone, language, length, emoji, style, advanced]
  );

  const selectedCaption = useMemo(
    () => captions.find((c) => c.id === selectedId) || captions[0] || null,
    [captions, selectedId]
  );

  const isSelectedSaved = useMemo(
    () => Boolean(selectedCaption && savedCaptions.some((s) => s.text === selectedCaption.text)),
    [selectedCaption, savedCaptions]
  );

  const generate = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    setCopiedId(null);
    setApiError('');

    try {
      let imageDataUrl = null;
      if (upload.previewUrl) {
        const res = await fetch(upload.previewUrl);
        const blob = await res.blob();
        imageDataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }

      const descriptionText = payload.description;
      const data = await generateCaptionsApi(
        {
          ...payload,
          description: descriptionText,
          ...(imageDataUrl ? { image: imageDataUrl } : {}),
        },
        controller.signal
      );

      if (controller.signal.aborted) return;
      const next = toCaptionItems(data.captions);
      setCaptions(next);
      setSelectedId(next[0]?.id || null);
      setStatus('success');
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (err) {
      if (err?.code === 'ERR_CANCELED' || err?.name === 'AbortError') return;
      setApiError(err?.message || 'Failed to generate captions. Please try again.');
      setStatus('error');
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  }, [payload, upload.previewUrl, upload.image]);

  const regenerate = useCallback(() => generate(), [generate]);

  const setAdvancedField = useCallback((field, value) => {
    setAdvanced((prev) => ({ ...prev, [field]: value }));
  }, []);

  const updateCaption = useCallback((id, text) => {
    setCaptions((prev) => prev.map((c) => (c.id === id ? { ...c, text } : c)));
  }, []);

  const copyCaption = useCallback(async (caption) => {
    if (!caption?.text) return false;
    const ok = await copyText(caption.text);
    if (ok) {
      setCopiedId(caption.id);
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 2200);
    }
    return ok;
  }, []);

  const downloadCaption = useCallback(
    (caption, index) => {
      if (!caption?.text) return;
      downloadTextFile(`caption-${index + 1}.txt`, caption.text);
    },
    []
  );

  const downloadAll = useCallback(() => {
    if (!captions.length) return;
    const content = captions.map((c, i) => `Caption ${i + 1}:\n${c.text}`).join('\n\n');
    downloadTextFile('captions.txt', content);
  }, [captions]);

  const generateRelatedHashtags = useCallback(() => {
    setHashtags(generateHashtags(payload));
    setShowHashtags(true);
  }, [payload]);

  const toggleSaveSelected = useCallback(() => {
    if (!selectedCaption) return;
    setSavedCaptions((prev) => {
      const exists = prev.some((s) => s.text === selectedCaption.text);
      const next = exists
        ? prev.filter((s) => s.text !== selectedCaption.text)
        : [
            {
              text: selectedCaption.text,
              platform,
              tone,
              savedAt: new Date().toISOString(),
            },
            ...prev,
          ];
      persistSavedCaptions(next);
      return next;
    });
  }, [selectedCaption, platform, tone]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      clearTimeout(copyTimerRef.current);
    },
    []
  );

  return {
    ...upload,
    description,
    setDescription,
    platform,
    setPlatform,
    tone,
    setTone,
    language,
    setLanguage,
    length,
    setLength,
    emoji,
    setEmoji,
    style,
    setStyle,
    advanced,
    setAdvancedField,
    status,
    captions,
    selectedId,
    setSelectedId,
    selectedCaption,
    copiedId,
    hashtags,
    showHashtags,
    setShowHashtags,
    savedCaptions,
    savedCount: savedCaptions.length,
    isSelectedSaved,
    isLoading: status === 'loading',
    apiError,
    generate,
    regenerate,
    updateCaption,
    copyCaption,
    downloadCaption,
    downloadAll,
    generateRelatedHashtags,
    toggleSaveSelected,
    resultsRef,
  };
}
