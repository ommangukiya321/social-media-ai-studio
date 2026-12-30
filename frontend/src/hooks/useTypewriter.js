import { useEffect, useState } from 'react';

export default function useTypewriter(words = [], { typeMs = 52, eraseMs = 24, holdMs = 1700 } = {}) {
  const [text, setText] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!words.length) return undefined;
    const word = words[index % words.length];
    let timer;

    if (text === word) {
      timer = setTimeout(() => setIndex((i) => i + 1), holdMs);
    } else if (word.startsWith(text)) {
      timer = setTimeout(() => setText(word.slice(0, text.length + 1)), typeMs);
    } else {
      timer = setTimeout(() => setText(text.slice(0, -1)), eraseMs);
    }

    return () => clearTimeout(timer);
  }, [text, index, words, typeMs, eraseMs, holdMs]);

  return words.length ? text : '';
}
