import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateHashtagsApi } from '../services/geminiServices.js';

const SAVED_KEY = 'create-ai:saved-hashtags';

function readSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export default function useHashtagGenerator() {
  const [topic, setTopic] = useState('');
  const [postContent, setPostContent] = useState('');
  const [platform, setPlatform] = useState('instagram');
  const [category, setCategory] = useState('technology');
  const [hashtagType, setHashtagType] = useState('popular');
  const [language, setLanguage] = useState('en');
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState('medium');

  const [status, setStatus] = useState('idle');
  const [results, setResults] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [topicError, setTopicError] = useState('');
  const [savedEntries, setSavedEntries] = useState(readSaved);

  const topicInputRef = useRef(null);
  const abortRef = useRef(null);

  const form = useMemo(
    () => ({ topic: topic.trim(), postContent, platform, category, type: hashtagType, language, count, difficulty }),
    [topic, postContent, platform, category, hashtagType, language, count, difficulty],
  );

  const selectedHashtags = useMemo(
    () => results.filter((tag) => selectedTags.includes(tag)),
    [results, selectedTags],
  );

  const activeTags = selectedHashtags.length ? selectedHashtags : results;
  const copyText = useMemo(() => activeTags.map((t) => `#${t}`).join(' '), [activeTags]);

  const resultsSignature = useMemo(() => results.join('|'), [results]);
  const isSaved = useMemo(
    () => Boolean(resultsSignature && savedEntries.some((s) => s.signature === resultsSignature)),
    [resultsSignature, savedEntries],
  );

  const allSelected = results.length > 0 && selectedTags.length === results.length;

  const runGeneration = useCallback(
    async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus('loading');
      setTopicError('');

      try {
        const contentText = (form.postContent || form.topic || '').trim();
        const data = await generateHashtagsApi(
          {
            content: contentText,
            platform: form.platform,
            category: form.category,
            count: form.count,
            language: form.language,
          },
          controller.signal
        );
        if (controller.signal.aborted) return;
        const tags = (data.hashtags || []).map((t) => t.replace(/^#+/, '').trim()).filter(Boolean);
        setResults(tags);
        setSelectedTags(tags);
        setStatus('success');
        document
          .getElementById('hashtag-results')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (err) {
        if (err?.code === 'ERR_CANCELED' || err?.name === 'AbortError') return;
        setTopicError(err?.message || 'Failed to generate hashtags. Please try again.');
        setStatus('idle');
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [form],
  );

  const handleTopicChange = useCallback((value) => {
    setTopic(value);
    if (value.trim()) setTopicError('');
  }, []);

  const generate = useCallback(() => {
    if (!topic.trim() && !postContent.trim()) {
      setTopicError('Please enter a topic or keyword first.');
      topicInputRef.current?.focus();
      return;
    }
    runGeneration();
  }, [topic, postContent, runGeneration]);

  const regenerate = useCallback(() => {
    if (!topic.trim() && !postContent.trim()) {
      setTopicError('Please enter a topic or keyword first.');
      topicInputRef.current?.focus();
      return;
    }
    runGeneration();
  }, [topic, postContent, runGeneration]);

  const toggleTag = useCallback((tag) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectedTags((prev) => (prev.length === results.length ? [] : [...results]));
  }, [results]);

  const removeHashtags = useCallback(() => {
    abortRef.current?.abort();
    setResults([]);
    setSelectedTags([]);
    setStatus('idle');
  }, []);

  const toggleSaveHashtags = useCallback(() => {
    if (!results.length) return;
    setSavedEntries((prev) => {
      const exists = prev.some((s) => s.signature === resultsSignature);
      const next = exists
        ? prev.filter((s) => s.signature !== resultsSignature)
        : [
            {
              signature: resultsSignature,
              tags: activeTags.map((t) => `#${t}`),
              topic: topic.trim(),
              platform,
              category,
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
  }, [results.length, resultsSignature, activeTags, topic, platform, category]);

  const downloadHashtags = useCallback(() => {
    if (!activeTags.length) return;
    const blob = new Blob([activeTags.map((t) => `#${t}`).join(' ')], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `create-ai-hashtags-${platform}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [activeTags, platform]);

  useEffect(() => () => abortRef.current?.abort(), []);

  return {
    topic,
    setTopic: handleTopicChange,
    postContent,
    setPostContent,
    platform,
    setPlatform,
    category,
    setCategory,
    hashtagType,
    setHashtagType,
    language,
    setLanguage,
    count,
    setCount,
    difficulty,
    setDifficulty,
    status,
    results,
    selectedTags,
    selectedHashtags,
    selectedCount: selectedHashtags.length,
    allSelected,
    copyText,
    topicError,
    isSaved,
    savedCount: savedEntries.length,
    generate,
    regenerate,
    toggleTag,
    toggleSelectAll,
    removeHashtags,
    toggleSaveHashtags,
    downloadHashtags,
    topicInputRef,
    isLoading: status === 'loading',
    hasResults: status === 'success' && results.length > 0,
  };
}
