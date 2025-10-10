import { useEffect } from 'react';

interface KeyboardShortcuts {
  onNewTask?: () => void;
  onSearch?: () => void;
  onTodayView?: () => void;
  onWeekView?: () => void;
  onMonthView?: () => void;
  onDailyView?: () => void;
  onRefresh?: () => void;
}

export const useKeyboardShortcuts = (shortcuts: KeyboardShortcuts) => {
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Don't trigger if user is typing in an input/textarea
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      // Check for modifier keys
      const isMod = event.metaKey || event.ctrlKey;
      const isShift = event.shiftKey;

      // N - New task
      if (event.key === 'n' && !isMod && !isShift) {
        event.preventDefault();
        shortcuts.onNewTask?.();
      }

      // / - Search
      if (event.key === '/' && !isMod && !isShift) {
        event.preventDefault();
        shortcuts.onSearch?.();
      }

      // T - Today view
      if (event.key === 't' && !isMod && !isShift) {
        event.preventDefault();
        shortcuts.onTodayView?.();
      }

      // W - Week view
      if (event.key === 'w' && !isMod && !isShift) {
        event.preventDefault();
        shortcuts.onWeekView?.();
      }

      // M - Month view
      if (event.key === 'm' && !isMod && !isShift) {
        event.preventDefault();
        shortcuts.onMonthView?.();
      }

      // D - Daily planning view
      if (event.key === 'd' && !isMod && !isShift) {
        event.preventDefault();
        shortcuts.onDailyView?.();
      }

      // R - Refresh
      if (event.key === 'r' && !isMod && !isShift) {
        event.preventDefault();
        shortcuts.onRefresh?.();
      }

      // Cmd/Ctrl + K - Search (common shortcut)
      if (event.key === 'k' && isMod) {
        event.preventDefault();
        shortcuts.onSearch?.();
      }
    };

    window.addEventListener('keydown', handleKeyPress);

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [shortcuts]);
};

export default useKeyboardShortcuts;
