import { useEffect } from 'react';

function isTypingTarget(element) {
  const tag = element?.tagName?.toLowerCase();
  return tag === 'input' || tag === 'textarea' || element?.isContentEditable;
}

export function useFullscreenShortcut(containerRef) {
  useEffect(() => {
    const handler = (event) => {
      if (event.key !== 'f' && event.key !== 'F') return;
      if (isTypingTarget(document.activeElement)) return;

      if (!document.fullscreenElement) {
        containerRef.current?.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [containerRef]);
}
