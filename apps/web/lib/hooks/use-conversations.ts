import { useState, useEffect, useCallback } from 'react';

export interface IChat {
  id: string;
  title: string;
  pinned: boolean;
  archived: boolean;
  folder?: string;
  updatedAt: string;
}

export interface IMessage {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  metadata?: {
    model?: string;
    inputTokens?: number;
    outputTokens?: number;
    latencyMs?: number;
    costUSD?: number;
    toolCalls?: { toolName: string; args: Record<string, unknown>; status: string }[];
  };
}

export function useConversations() {
  const [chats, setChats] = useState<IChat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);

  const fetchChats = useCallback(async () => {
    try {
      const res = await fetch('/api/conversations');
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (data.success) {
        setChats(data.chats || []);
      }
    } catch (err) {
      console.error('Failed to load chats', err);
    }
  }, []);

  const selectChat = useCallback(async (chatId: string) => {
    setActiveChatId(chatId);
    try {
      const res = await fetch(`/api/conversations/${chatId}`);
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (data.success && data.messages) {
        setMessages(data.messages);
      } else {
        setMessages([]);
      }
    } catch (err) {
      console.error('Failed to load chat history', err);
      setMessages([]);
    }
  }, []);

  const createNewChat = useCallback(() => {
    setActiveChatId(null);
    setMessages([]);
  }, []);

  const togglePinChat = useCallback((chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, pinned: !c.pinned } : c))
    );
  }, []);

  const sendMessage = useCallback(
    async (
      userPrompt: string,
      options?: {
        projectId?: string;
        workspaceId?: string;
        selectedModel?: string;
        telemetry?: Record<string, unknown>;
      }
    ) => {
      if (!userPrompt.trim() || loading) return;

      setLoading(true);

      const tempUserMsg: IMessage = {
        id: `temp_${Date.now()}`,
        role: 'user',
        content: userPrompt
      };

      setMessages((prev) => [...prev, tempUserMsg]);

      try {
        const res = await fetch('/api/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chatId: activeChatId || undefined,
            projectId: options?.projectId,
            workspaceId: options?.workspaceId,
            userPrompt,
            telemetry: {
              ...options?.telemetry,
              model: options?.selectedModel || 'gpt-4o'
            }
          })
        });

        const text = await res.text();
        const data = text ? JSON.parse(text) : {};
        if (data.success) {
          if (data.chat?.id) {
            setActiveChatId(data.chat.id);
          }
          await fetchChats();
          if (data.assistantMessage) {
            setMessages((prev) => {
              const filtered = prev.filter((m) => m.id !== tempUserMsg.id);
              return [...filtered, data.userMessage, data.assistantMessage];
            });
          }
        }
      } catch (err) {
        console.error('Failed to send message', err);
      } finally {
        setLoading(false);
      }
    },
    [activeChatId, loading, fetchChats]
  );

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  const filteredChats = chats.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFolder = selectedFolder ? c.folder === selectedFolder : true;
    return matchesSearch && matchesFolder;
  });

  return {
    chats: filteredChats,
    allChats: chats,
    activeChatId,
    messages,
    loading,
    searchQuery,
    setSearchQuery,
    selectedFolder,
    setSelectedFolder,
    selectChat,
    createNewChat,
    togglePinChat,
    sendMessage,
    fetchChats
  };
}
