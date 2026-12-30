import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { describeIdea } from '../components/post-ideas-generator/ideasEngine.js';
import { generateIdeasApi } from '../services/geminiServices.js';
import { generateCaptions } from '../components/caption-generator/captionEngine.js';
import { generateHashtags } from '../components/hashtag-generator/hashtagEngine.js';

const SAVED_KEY = 'create-ai:saved-post-ideas';

const EXAMPLE_IDEAS = [
  { title: '5 AI Tools That Every Creator Should Try in 2026', emoji: '⚡' },
  { title: 'How to Grow on Social Media Using AI?', emoji: '🚀' },
  { title: 'Top 5 Productivity Tips for Students', emoji: '⬆️' },
  { title: 'AI vs Human – Who Creates Better Content?', emoji: '🤔' },
  { title: 'Travel More, Worry Less – 10 Travel Tips', emoji: '🏖️' },
];

function readSavedIdeas() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((s) => s && Array.isArray(s.ideas)) : [];
  } catch {
    return [];
  }
}

function persistSavedIdeas(next) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  } catch {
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
function toIdeaItems(ideas) {
  idCounter += 1;
  return ideas.map((idea, i) => ({
    id: `pi-${idCounter}-${i}`,
    title: idea.title,
    emoji: idea.emoji || '✨',
  }));
}

export default function usePostIdeasGenerator() {
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState('instagram');
  const [category, setCategory] = useState('educational');
  const [audience, setAudience] = useState('students');
  const [format, setFormat] = useState('reels');
  const [language, setLanguage] = useState('en');
  const [count, setCount] = useState(5);
  const [style, setStyle] = useState('creative');

  const [status, setStatus] = useState('success');
  const [initialIdeas] = useState(() => toIdeaItems(EXAMPLE_IDEAS));
  const [ideas, setIdeas] = useState(initialIdeas);
  const [topicError, setTopicError] = useState('');
  const [savedEntries, setSavedEntries] = useState(readSavedIdeas);

  const topicInputRef = useRef(null);
  const abortRef = useRef(null);
  const seedRef = useRef(1);
  const resultsRef = useRef(null);

  const form = useMemo(
    () => ({ topic: topic.trim(), platform, category, audience, format, language, count, style }),
    [topic, platform, category, audience, format, language, count, style],
  );

  const ideasSignature = useMemo(() => ideas.map((i) => i.title).join('|'), [ideas]);
  const isSaved = useMemo(
    () => Boolean(ideasSignature && savedEntries.some((s) => s.signature === ideasSignature)),
    [ideasSignature, savedEntries],
  );

  const copyText = useMemo(
    () => ideas.map((idea, i) => `${i + 1}. ${idea.title} ${idea.emoji}`).join('\n'),
    [ideas],
  );

  const runGeneration = useCallback(
    async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus('loading');
      setTopicError('');

      try {
        const data = await generateIdeasApi(
          {
            topic: form.topic,
            platform: form.platform,
            category: form.category,
            audience: form.audience,
            format: form.format,
            language: form.language,
            count: form.count,
            style: form.style,
          },
          controller.signal
        );
        if (controller.signal.aborted) return;
        const next = toIdeaItems(data.ideas || []);
        setIdeas(next);
        setStatus('success');
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (err) {
        if (err?.code === 'ERR_CANCELED' || err?.name === 'AbortError') return;
        setTopicError(err?.message || 'Failed to generate post ideas. Please try again.');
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
    if (!topic.trim()) {
      setTopicError('Please enter a topic or niche first.');
      topicInputRef.current?.focus();
      return;
    }
    seedRef.current = 1;
    runGeneration();
  }, [topic, runGeneration]);

  const regenerate = useCallback(() => {
    if (!topic.trim()) {
      setTopicError('Please enter a topic or niche first.');
      topicInputRef.current?.focus();
      return;
    }
    seedRef.current += 1;
    runGeneration();
  }, [topic, runGeneration]);

  const describe = useCallback((idea) => describeIdea(idea, form), [form]);

  const captionForIdea = useCallback(
    (idea) => {
      const captions = generateCaptions({
        description: `${topic.trim()} — ${idea.title}`,
        platform,
        language,
        seed: seedRef.current + 3,
      });
      return captions[0] || '';
    },
    [topic, platform, language],
  );

  const hashtagsForIdea = useCallback(
    (idea) => {
      const categoryMap = {
        educational: 'education',
        motivational: 'health',
        entertaining: 'entertainment',
        informative: 'technology',
        promotional: 'marketing',
        inspirational: 'business',
        trending: 'technology',
      };
      return generateHashtags({
        topic: topic.trim() || idea.title,
        postContent: idea.title,
        platform,
        category: categoryMap[category] || 'technology',
        language,
        count: 8,
      }).map((t) => `#${t}`);
    },
    [topic, platform, category, language],
  );

  const toggleSaveIdeas = useCallback(() => {
    if (!ideas.length) return;
    setSavedEntries((prev) => {
      const exists = prev.some((s) => s.signature === ideasSignature);
      const next = exists
        ? prev.filter((s) => s.signature !== ideasSignature)
        : [
            {
              signature: ideasSignature,
              ideas: ideas.map((i) => i.title),
              topic: topic.trim(),
              platform,
              category,
              audience,
              savedAt: new Date().toISOString(),
            },
            ...prev,
          ];
      persistSavedIdeas(next);
      return next;
    });
  }, [ideas, ideasSignature, topic, platform, category, audience]);

  const downloadIdeas = useCallback(() => {
    if (!ideas.length) return;
    downloadTextFile('post-ideas.txt', copyText);
  }, [ideas.length, copyText]);

  useEffect(() => () => abortRef.current?.abort(), []);

  return {
    topic,
    setTopic: handleTopicChange,
    platform,
    setPlatform,
    category,
    setCategory,
    audience,
    setAudience,
    format,
    setFormat,
    language,
    setLanguage,
    count,
    setCount,
    style,
    setStyle,
    status,
    ideas,
    copyText,
    topicError,
    isSaved,
    savedCount: savedEntries.length,
    isLoading: status === 'loading',
    hasResults: status === 'success' && ideas.length > 0,
    generate,
    regenerate,
    describe,
    captionForIdea,
    hashtagsForIdea,
    toggleSaveIdeas,
    downloadIdeas,
    topicInputRef,
    resultsRef,
  };
}
