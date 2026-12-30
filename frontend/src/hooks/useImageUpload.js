import { useCallback, useEffect, useRef, useState } from 'react';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

export default function useImageUpload({ maxSizeMB = 10 } = {}) {
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);
  const urlRef = useRef(null);

  const revokeUrl = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  const acceptFile = useCallback(
    (file) => {
      if (!file) return;
      const typeOk = ACCEPTED_TYPES.includes(file.type) || ACCEPTED_EXTENSIONS.test(file.name || '');
      if (!typeOk) {
        setError('Please upload a JPG, PNG or WEBP image.');
        return;
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        setError(`Image must be ${maxSizeMB}MB or smaller.`);
        return;
      }
      revokeUrl();
      const url = URL.createObjectURL(file);
      urlRef.current = url;
      setImage({ name: file.name, size: file.size, type: file.type, url });
      setError('');
    },
    [maxSizeMB, revokeUrl]
  );

  const openPicker = useCallback(() => inputRef.current?.click(), []);

  const handleInputChange = useCallback(
    (e) => {
      acceptFile(e.target.files?.[0]);
      e.target.value = '';
    },
    [acceptFile]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    if (!e.currentTarget.contains(e.relatedTarget)) setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      acceptFile(e.dataTransfer?.files?.[0]);
    },
    [acceptFile]
  );

  const clearImage = useCallback(() => {
    revokeUrl();
    setImage(null);
    setError('');
    setIsDragging(false);
  }, [revokeUrl]);

  useEffect(() => revokeUrl, [revokeUrl]);

  return {
    image,
    previewUrl: image?.url || null,
    error,
    isDragging,
    inputRef,
    openPicker,
    handleInputChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    clearImage,
    removeImage: clearImage,
  };
}
