import { useEffect, useRef, useState } from 'react';

function getTargetElement(target: EventTarget | null): Element | null {
  if (!target) return null;
  if (target instanceof Element) return target;
  if (target instanceof Node) return target.parentElement;
  return null;
}

function isInsideEditorPanel(el: Element | null): boolean {
  return Boolean(el?.closest('[data-editor-panel="true"]'));
}

function isEditableOrAllowedCopy(el: Element | null): boolean {
  if (!el) return false;
  if (isInsideEditorPanel(el)) return true;
  if (el.closest('[data-allow-copy="true"]')) return true;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (el.closest('input, textarea, select, [contenteditable="true"]')) return true;
  return false;
}

export function useContentProtection(): boolean {
  const [showNotice, setShowNotice] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const triggerNotice = () => {
      setShowNotice(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setShowNotice(false);
        timerRef.current = null;
      }, 2200);
    };

    const handleContextMenu = (e: MouseEvent) => {
      const el = getTargetElement(e.target);
      if (isInsideEditorPanel(el)) return;
      if (el?.tagName === 'IMG' || !isEditableOrAllowedCopy(el)) {
        e.preventDefault();
        triggerNotice();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const el = getTargetElement(e.target);
      if (isInsideEditorPanel(el)) return;
      if (el?.tagName === 'IMG' || !isEditableOrAllowedCopy(el)) {
        e.preventDefault();
      }
    };

    const handleSelectStart = (e: Event) => {
      const el = getTargetElement(e.target);
      if (!isEditableOrAllowedCopy(el)) {
        e.preventDefault();
      }
    };

    const handleCopyOrCut = (e: ClipboardEvent) => {
      const el = getTargetElement(e.target);
      if (!isEditableOrAllowedCopy(el)) {
        e.preventDefault();
        triggerNotice();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const el = getTargetElement(e.target);
      if (isInsideEditorPanel(el)) return;

      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      // Preserve owner editor unlock shortcut Ctrl+Shift+E / Cmd+Shift+E
      if (ctrlOrMeta && e.shiftKey && key === 'e') {
        return;
      }

      if (isEditableOrAllowedCopy(el)) {
        // Still block page save/source shortcuts even if focus is in an input
        if (ctrlOrMeta && (key === 's' || key === 'u')) {
          e.preventDefault();
          triggerNotice();
        }
        return;
      }

      // Block copy, cut, select all, save page, view source
      if (ctrlOrMeta && !e.shiftKey && (key === 'c' || key === 'x' || key === 'a' || key === 's' || key === 'u')) {
        e.preventDefault();
        triggerNotice();
        return;
      }

      // Block common inspect / save shortcuts
      if (
        e.key === 'F12' ||
        (ctrlOrMeta && e.shiftKey && (key === 'i' || key === 'j' || key === 'c'))
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu, true);
    document.addEventListener('dragstart', handleDragStart, true);
    document.addEventListener('selectstart', handleSelectStart, true);
    document.addEventListener('copy', handleCopyOrCut, true);
    document.addEventListener('cut', handleCopyOrCut, true);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu, true);
      document.removeEventListener('dragstart', handleDragStart, true);
      document.removeEventListener('selectstart', handleSelectStart, true);
      document.removeEventListener('copy', handleCopyOrCut, true);
      document.removeEventListener('cut', handleCopyOrCut, true);
      document.removeEventListener('keydown', handleKeyDown, true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return showNotice;
}
