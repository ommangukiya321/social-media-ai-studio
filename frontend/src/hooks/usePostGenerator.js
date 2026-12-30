import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generatePost } from '../services/postGeneratorService';

export const DEFAULT_ADVANCED = {
  audience: '',
  keywords: '',
  callToAction: 'none',
  language: 'en',
};

export default function usePostGenerator() {
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState('instagram');
  const [length, setLength] = useState('standard');
  const [tone, setTone] = useState('professional');
  const [advanced, setAdvanced] = useState(DEFAULT_ADVANCED);

  const [status, setStatus] = useState('idle');
  const [post, setPost] = useState(null);
  const [error, setError] = useState(null);
  const [topicError, setTopicError] = useState('');

  const topicInputRef = useRef(null);
  const abortRef = useRef(null);

  const payload = useMemo(
    () => ({
      topic: topic.trim(),
      platform,
      length,
      tone,
      audience: advanced.audience.trim(),
      keywords: advanced.keywords.trim(),
      callToAction: advanced.callToAction,
      language: advanced.language,
    }),
    [topic, platform, length, tone, advanced]
  );

  const fullText = useMemo(() => {
    if (!post) return '';
    const tags = post.hashtags?.length ? `\n\n${post.hashtags.join(' ')}` : '';
    return `${post.content}${tags}`;
  }, [post]);

  const characterCount = useMemo(() => fullText.length, [fullText]);

  const generate = useCallback(async () => {
    if (!topic.trim()) {
      setTopicError('Please enter a topic or idea first.');
      topicInputRef.current?.focus();
      return;
    }
    setTopicError('');

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    setError(null);
    try {
      const result = await generatePost(payload, controller.signal);
      setPost({ ...result, platform: payload.platform });
      setStatus('success');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError({
        code: err.code || 'GENERATE_FAILED',
        message: err.message || 'Something went wrong while generating your post.',
      });
      setStatus('error');
    }
  }, [payload, topic]);

  const regenerate = useCallback(() => {
    generate();
  }, [generate]);

  const setAdvancedField = useCallback((field, value) => {
    setAdvanced((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleTopicChange = useCallback((value) => {
    setTopic(value);
    if (value.trim()) setTopicError('');
  }, []);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    []
  );

  return {
    topic,
    setTopic: handleTopicChange,
    platform,
    setPlatform,
    length,
    setLength,
    tone,
    setTone,
    advanced,
    setAdvancedField,
    status,
    post,
    error,
    topicError,
    fullText,
    characterCount,
    generate,
    regenerate,
    topicInputRef,
    isLoading: status === 'loading',
  };
}
