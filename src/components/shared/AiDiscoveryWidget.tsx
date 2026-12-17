"use client";

import { useMutation } from "@tanstack/react-query";
import { cn } from "cn";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Loader2,
  RotateCcw,
  SendHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ApiClientError, apiFetch } from "@/lib/api";
import type { AiRecommendationEntry, AiRecommendationResponse } from "@/types";
import { AiChatProductCard } from "./AiChatProductCard";

const STARTER_PROMPTS = [
  "SaaS Figma UI kit",
  "Next.js storefront",
  "TypeScript handbook",
  "Dashboard icons",
] as const;

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  query?: string;
  recommendations?: AiRecommendationEntry[];
  isError?: boolean;
}

function createMessageId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AiDiscoveryWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [queryInput, setQueryInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollThreadToBottom = () => {
    window.requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  };

  const aiMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await apiFetch<AiRecommendationResponse>(
        "/ai/recommendations",
        {
          method: "POST",
          body: { query },
        },
      );
      return response.data;
    },
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId("assistant"),
          role: "assistant",
          content: data.summary,
          query: data.query,
          recommendations: data.recommendations,
        },
      ]);
      scrollThreadToBottom();
    },
    onError: (err, submittedQuery) => {
      const friendlyMessage =
        err instanceof ApiClientError
          ? err.message
          : "AI recommendation service is temporarily unavailable.";
      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId("assistant-err"),
          role: "assistant",
          content: friendlyMessage,
          query: submittedQuery,
          isError: true,
        },
      ]);
      scrollThreadToBottom();
    },
  });

  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 80);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const submitQuery = (rawQuery: string) => {
    if (aiMutation.isPending) return;

    const trimmed = rawQuery.trim();
    if (trimmed.length < 2) {
      setValidationError("Please enter at least 2 characters.");
      return;
    }
    if (trimmed.length > 300) {
      setValidationError("Query must be under 300 characters.");
      return;
    }

    setValidationError(null);
    setQueryInput("");
    setMessages((prev) => [
      ...prev,
      {
        id: createMessageId("user"),
        role: "user",
        content: trimmed,
      },
    ]);
    scrollThreadToBottom();
    aiMutation.mutate(trimmed);
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitQuery(queryInput);
  };

  const handleProductNavigate = () => {
    if (typeof window !== "undefined" && window.innerWidth < 640) {
      setIsOpen(false);
    }
  };

  const handleClearConversation = () => {
    setMessages([]);
    setValidationError(null);
    aiMutation.reset();
    inputRef.current?.focus();
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.section
            id="pixelmart-ai-assistant-panel"
            role="dialog"
            aria-label="AI Discovery Assistant"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-4 bottom-20 z-50 flex h-[min(74vh,560px)] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl sm:right-6 sm:bottom-22"
          >
            {/* Panel Header */}
            <header className="flex items-center justify-between gap-3 border-b border-border bg-surface-subtle/60 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Bot className="size-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-heading text-sm font-semibold text-foreground">
                    AI Discovery Assistant
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Instant catalog matcher
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleClearConversation}
                    disabled={aiMutation.isPending}
                    aria-label="Clear conversation"
                    className="h-8 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    Clear
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close AI Discovery Assistant"
                  className="size-8 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </header>

            {/* Chat Message Thread */}
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {/* Persistent Welcome & Starter Prompts */}
              <div className="rounded-xl border border-border bg-surface-subtle/70 p-3.5">
                <p className="text-xs leading-relaxed text-foreground">
                  Describe what you&apos;re building, designing, or learning,
                  and I&apos;ll recommend verified PixelMart digital assets from
                  our catalog.
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={aiMutation.isPending}
                      onClick={() => submitQuery(prompt)}
                      className="rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground/85 transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Conversation History */}
              {messages.map((message) => {
                if (message.role === "user") {
                  return (
                    <div key={message.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-xs leading-relaxed text-primary-foreground">
                        {message.content}
                      </div>
                    </div>
                  );
                }

                if (message.isError) {
                  return (
                    <div
                      key={message.id}
                      className="space-y-2.5 rounded-xl border border-destructive/30 bg-destructive-subtle/40 p-3"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle
                          className="mt-0.5 size-4 shrink-0 text-destructive"
                          aria-hidden="true"
                        />
                        <p className="text-xs leading-relaxed text-foreground">
                          {message.content}
                        </p>
                      </div>
                      <Link
                        href={
                          message.query
                            ? `/explore?q=${encodeURIComponent(message.query)}`
                            : "/explore"
                        }
                        onClick={handleProductNavigate}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                          className: "h-7 gap-1 bg-card px-2.5 text-[11px]",
                        })}
                      >
                        Search in Explore
                        <ArrowRight className="size-3" aria-hidden="true" />
                      </Link>
                    </div>
                  );
                }

                const items = message.recommendations?.slice(0, 4) ?? [];
                return (
                  <div
                    key={message.id}
                    className="space-y-2.5 rounded-2xl rounded-tl-sm border border-border bg-surface-subtle/70 p-3"
                  >
                    <p className="text-xs leading-relaxed text-foreground">
                      {message.content}
                    </p>
                    {items.length > 0 && (
                      <div className="space-y-2">
                        {items.map((entry) => (
                          <AiChatProductCard
                            key={entry.product._id}
                            entry={entry}
                            onNavigate={handleProductNavigate}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Pending Typing Indicator */}
              {aiMutation.isPending && (
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-border bg-surface-subtle/70 px-3.5 py-2.5 text-xs text-muted-foreground">
                  <Loader2
                    className="size-3.5 animate-spin text-primary"
                    aria-hidden="true"
                  />
                  <span>Matching catalog assets...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Composer Footer */}
            <footer className="border-t border-border bg-card p-3">
              <form
                onSubmit={handleFormSubmit}
                noValidate
                className="flex items-center gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={queryInput}
                  disabled={aiMutation.isPending}
                  onChange={(e) => {
                    setQueryInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Describe what you're building..."
                  aria-label="Describe the digital product you need"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/20 disabled:opacity-60"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={aiMutation.isPending}
                  aria-label="Send message"
                  className="size-9 shrink-0 rounded-lg bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  <SendHorizontal className="size-4" aria-hidden="true" />
                </Button>
              </form>
              {validationError && (
                <p className="mt-1.5 text-[11px] text-destructive">
                  {validationError}
                </p>
              )}
            </footer>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Global Floating Trigger Button */}
      <button
        type="button"
        aria-label={
          isOpen
            ? "Close AI Discovery Assistant"
            : "Open AI Discovery Assistant"
        }
        aria-expanded={isOpen}
        aria-controls="pixelmart-ai-assistant-panel"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "fixed right-5 bottom-5 z-50 inline-flex h-12 items-center gap-2 rounded-full border border-primary/20 bg-primary px-4 text-sm font-medium text-primary-foreground shadow-lg transition-all hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:right-6 sm:bottom-6",
          isOpen && "w-12 justify-center px-0",
        )}
      >
        {isOpen ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <>
            <Bot className="size-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">AI Assistant</span>
          </>
        )}
      </button>
    </>
  );
}
