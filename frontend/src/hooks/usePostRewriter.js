import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateRewritesApi } from '../services/geminiServices.js';

const SAVED_KEY = 'create-ai:saved-rewritten-posts';
export const MAX_POST_LENGTH = 1000;

const EXAMPLE_POST =
  'Today was a great day! I spent time with friends, enjoyed the sunshine, and took some beautiful photos. Feeling grateful for these little moments. ❤️';

const EXAMPLE_REWRITES = [
  "Had an amazing day with great company, beautiful weather, and memories captured in photos. Truly grateful for life's simple joys! ✨",
  'A perfect day filled with sunshine, laughter, and unforgettable moments with friends. ❤️',
  'Spent the day with friends, soaking up the sun and capturing beautiful memories. ☀️ 📸',
  'Nothing beats a day with good friends, great vibes, and a heart full of gratitude. 💙',
  'Beautiful day, amazing company, and plenty of photos to remember it all. ✨',
];

function readSavedPosts() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((s) => s && typeof s.text === 'string') : [];
  } catch {
    return [];
  }
}

function persistSavedPosts(next) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  } catch {
  }
}

async function copyTextAction(text) {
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
function toRewriteItems(texts) {
  idCounter += 1;
  return texts.map((text, i) => ({ id: `pr-${idCounter}-${i}`, text }));
}

export default function usePostRewriter() {
  const [originalPost, setOriginalPost] = useState(EXAMPLE_POST);
  const [platform, setPlatform] = useState('instagram');
  const [tone, setTone] = useState('professional');
  const [language, setLanguage] = useState('en');
  const [style, setStyle] = useState('engaging');
  const [length, setLength] = useState('medium');
  const [emoji, setEmoji] = useState('with');
  const [variations, setVariations] = useState(5);

  const [status, setStatus] = useState('success');
  const [initialRewrites] = useState(() => toRewriteItems(EXAMPLE_REWRITES));
  const [rewrites, setRewrites] = useState(initialRewrites);
  const [selectedId, setSelectedId] = useState(initialRewrites[0]?.id || null);
  const [copiedId, setCopiedId] = useState(null);
  const [postError, setPostError] = useState('');
  const [savedPosts, setSavedPosts] = useState(readSavedPosts);

  const postInputRef = useRef(null);
  const abortRef = useRef(null);
  const copyTimerRef = useRef(null);
  const resultsRef = useRef(null);

  const payload = useMemo(
    () => ({
      original: originalPost.trim(),
      platform,
      tone,
      language,
      style,
      length,
      emoji,
      count: variations,
    }),
    [originalPost, platform, tone, language, style, length, emoji, variations],
  );

  const selectedRewrite = useMemo(
    () => rewrites.find((r) => r.id === selectedId) || rewrites[0] || null,
    [rewrites, selectedId],
  );
  const selectedIndex = useMemo(
    () => Math.max(0, rewrites.findIndex((r) => r.id === selectedRewrite?.id)),
    [rewrites, selectedRewrite],
  );

  const isSelectedSaved = useMemo(
    () => Boolean(selectedRewrite && savedPosts.some((s) => s.text === selectedRewrite.text)),
    [selectedRewrite, savedPosts],
  );

  const charCount = originalPost.length;

  const runGeneration = useCallback(
    async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus('loading');
      setCopiedId(null);
      setPostError('');

      try {
        const data = await generateRewritesApi(
          {
            original: payload.original,
            platform: payload.platform,
            tone: payload.tone,
            language: payload.language,
            style: payload.style,
            length: payload.length,
            count: payload.count,
          },
          controller.signal
        );
        if (controller.signal.aborted) return;
        const next = toRewriteItems(data.variations || []);
        setRewrites(next);
        setSelectedId(next[0]?.id || null);
        setStatus('success');
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (err) {
        if (err?.code === 'ERR_CANCELED' || err?.name === 'AbortError') return;
        setPostError(err?.message || 'Failed to rewrite post. Please try again.');
        setStatus('idle');
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [payload],
  );

  const handlePostChange = useCallback((value) => {
    setOriginalPost(value.slice(0, MAX_POST_LENGTH));
    if (value.trim()) setPostError('');
  }, []);

  const rewrite = useCallback(() => {
    if (!originalPost.trim()) {
      setPostError('Please paste or write your original post first.');
      postInputRef.current?.focus();
      return;
    }
    runGeneration();
  }, [originalPost, runGeneration]);

  const regenerate = useCallback(() => {
    if (!originalPost.trim()) {
      setPostError('Please paste or write your original post first.');
      postInputRef.current?.focus();
      return;
    }
    runGeneration();
  }, [originalPost, runGeneration]);

  const updateRewrite = useCallback((id, text) => {
    setRewrites((prev) => prev.map((r) => (r.id === id ? { ...r, text } : r)));
  }, []);

  const copyRewrite = useCallback(async (rewrite) => {
    if (!rewrite?.text) return false;
    const ok = await copyTextAction(rewrite.text);
    if (ok) {
      setCopiedId(rewrite.id);
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 2200);
    }
    return ok;
  }, []);

  const copyAllText = useMemo(
    () => rewrites.map((r, i) => `Option ${i + 1}:\n${r.text}`).join('\n\n'),
    [rewrites],
  );

  const downloadRewrite = useCallback(
    (rewrite, index) => {
      if (!rewrite?.text) return;
      downloadTextFile(`rewritten-post-${index + 1}.txt`, rewrite.text);
    },
    [],
  );

  const downloadSelected = useCallback(() => {
    if (!selectedRewrite) return;
    downloadRewrite(selectedRewrite, selectedIndex);
  }, [selectedRewrite, selectedIndex, downloadRewrite]);

  const toggleSaveSelected = useCallback(() => {
    if (!selectedRewrite) return;
    setSavedPosts((prev) => {
      const exists = prev.some((s) => s.text === selectedRewrite.text);
      const next = exists
        ? prev.filter((s) => s.text !== selectedRewrite.text)
        : [
            {
              text: selectedRewrite.text,
              original: payload.original,
              tone,
              style,
              savedAt: new Date().toISOString(),
            },
            ...prev,
          ];
      persistSavedPosts(next);
      return next;
    });
  }, [selectedRewrite, payload.original, tone, style]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      clearTimeout(copyTimerRef.current);
    },
    [],
  );

  return {
    originalPost,
    setOriginalPost: handlePostChange,
    platform,
    setPlatform,
    tone,
    setTone,
    language,
    setLanguage,
    style,
    setStyle,
    length,
    setLength,
    emoji,
    setEmoji,
    variations,
    setVariations,
    charCount,
    maxLength: MAX_POST_LENGTH,
    status,
    rewrites,
    selectedId,
    setSelectedId,
    selectedRewrite,
    selectedIndex,
    copiedId,
    copyAllText,
    postError,
    isSelectedSaved,
    savedCount: savedPosts.length,
    isLoading: status === 'loading',
    hasResults: status === 'success' && rewrites.length > 0,
    rewrite,
    regenerate,
    updateRewrite,
    copyRewrite,
    downloadRewrite,
    downloadSelected,
    toggleSaveSelected,
    postInputRef,
    resultsRef,
  };
}
