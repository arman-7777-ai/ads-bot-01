import { useEffect } from 'react';

export interface IKeyboardShortcutsOptions {
  onSearch?: () => void;
  onNewChat?: () => void;
  onToggleAgentPanel?: () => void;
}

export function useKeyboardShortcuts(options: IKeyboardShortcutsOptions) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      // Cmd/Ctrl + K -> Global Search
      if (isCmdOrCtrl && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        options.onSearch?.();
      }

      // Cmd/Ctrl + N -> New Chat
      if (isCmdOrCtrl && e.key.toLowerCase() === 'n' && !e.shiftKey) {
        e.preventDefault();
        options.onNewChat?.();
      }

      // Cmd/Ctrl + Shift + E -> Toggle Agent Execution Panel
      if (isCmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        options.onToggleAgentPanel?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [options]);
}
