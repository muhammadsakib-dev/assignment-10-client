"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AiChatMessage } from "@/components/shared/AiChatThread";
import {
  type AiStreamHistoryItem,
  streamAiRecommendations,
} from "@/lib/ai-stream";

function createMessageId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useAiChatStream(
  onMessagesChange?: (behavior?: ScrollBehavior) => void,
) {
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const stopStreaming = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
    setMessages((prev) =>
      prev.map((msg) =>
        msg.isStreaming ? { ...msg, isStreaming: false } : msg,
      ),
    );
  }, []);

  const clearConversation = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
    setMessages([]);
  }, []);

  const sendQuery = useCallback(
    async (trimmed: string) => {
      if (isStreaming) return;

      const history: AiStreamHistoryItem[] = messages
        .filter((msg) => !msg.isError && msg.content.trim().length > 0)
        .slice(-6)
        .map((msg) => ({
          role: msg.role,
          content: msg.content.trim().slice(0, 600),
        }));

      const userId = createMessageId("user");
      const assistantId = createMessageId("assistant");

      setIsStreaming(true);
      setMessages((prev) => [
        ...prev,
        { id: userId, role: "user", content: trimmed },
        {
          id: assistantId,
          role: "assistant",
          content: "",
          query: trimmed,
          isStreaming: true,
        },
      ]);
      onMessagesChange?.("smooth");

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        await streamAiRecommendations({
          query: trimmed,
          history,
          signal: controller.signal,
          handlers: {
            onDelta: (chunk) => {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantId
                    ? { ...msg, content: `${msg.content}${chunk}` }
                    : msg,
                ),
              );
              onMessagesChange?.("auto");
            },
            onRecommendations: (recommendations) => {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantId ? { ...msg, recommendations } : msg,
                ),
              );
              onMessagesChange?.("smooth");
            },
            onError: (friendlyMessage) => {
              setMessages((prev) =>
                prev.map((msg) => {
                  if (msg.id !== assistantId) return msg;
                  if (msg.content.trim().length === 0) {
                    return {
                      ...msg,
                      content: friendlyMessage,
                      isError: true,
                      isStreaming: false,
                    };
                  }
                  return {
                    ...msg,
                    content: `${msg.content}\n\n(${friendlyMessage})`,
                    isStreaming: false,
                  };
                }),
              );
              onMessagesChange?.("smooth");
            },
            onDone: () => {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantId ? { ...msg, isStreaming: false } : msg,
                ),
              );
              onMessagesChange?.("smooth");
            },
          },
        });
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setIsStreaming(false);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId && msg.isStreaming
              ? { ...msg, isStreaming: false }
              : msg,
          ),
        );
      }
    },
    [isStreaming, messages, onMessagesChange],
  );

  return {
    messages,
    isStreaming,
    sendQuery,
    stopStreaming,
    clearConversation,
  };
}
