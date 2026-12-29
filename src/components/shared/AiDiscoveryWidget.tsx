"use client";

import { cn } from "cn";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, RotateCcw, SendHorizontal, Square, X } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { useAiChatStream } from "@/hooks/useAiChatStream";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion";
import { AiChatThread } from "./AiChatThread";

export function AiDiscoveryWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [queryInput, setQueryInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollThreadToBottom = useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      window.requestAnimationFrame(() => {
        messagesEndRef.current?.scrollIntoView({ behavior });
      });
    },
    [],
  );

  const { messages, isStreaming, sendQuery, stopStreaming, clearConversation } =
    useAiChatStream(scrollThreadToBottom);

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

  const submitQuery = async (rawQuery: string) => {
    if (isStreaming) return;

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
    await sendQuery(trimmed);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitQuery(queryInput);
  };

  const handleProductNavigate = () => {
    if (typeof window !== "undefined" && window.innerWidth < 640) {
      setIsOpen(false);
    }
  };

  const handleClearConversation = () => {
    clearConversation();
    setValidationError(null);
    inputRef.current?.focus();
  };

  // Keep auth, checkout/payment, and dashboard workspaces uncluttered by the floating widget
  const hideWidget =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/payment");
  if (hideWidget) {
    return null;
  }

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
            transition={{
              duration: MOTION_DURATION.fast,
              ease: MOTION_EASE,
            }}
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
                    Live streaming catalog assistant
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

            <AiChatThread
              messages={messages}
              isPending={isStreaming}
              messagesEndRef={messagesEndRef}
              onSelectPrompt={(prompt) => void submitQuery(prompt)}
              onProductNavigate={handleProductNavigate}
            />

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
                  disabled={isStreaming}
                  onChange={(e) => {
                    setQueryInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Describe what you're building..."
                  aria-label="Describe the digital product you need"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/20 disabled:opacity-60"
                />
                {isStreaming ? (
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={stopStreaming}
                    aria-label="Stop generating"
                    className="size-9 shrink-0 rounded-lg border-border text-foreground hover:bg-muted"
                  >
                    <Square
                      className="size-3.5 fill-current"
                      aria-hidden="true"
                    />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    size="icon"
                    aria-label="Send message"
                    className="size-9 shrink-0 rounded-lg bg-primary text-primary-foreground hover:bg-primary-hover"
                  >
                    <SendHorizontal className="size-4" aria-hidden="true" />
                  </Button>
                )}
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
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        aria-label={
          isOpen
            ? "Close AI Discovery Assistant"
            : "Open AI Discovery Assistant"
        }
        aria-expanded={isOpen}
        aria-controls="pixelmart-ai-assistant-panel"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "fixed right-5 bottom-5 z-50 inline-flex h-12 items-center gap-2 rounded-full border border-primary/20 bg-primary px-4 text-sm font-medium text-primary-foreground shadow-lg transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:right-6 sm:bottom-6",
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
      </motion.button>
    </>
  );
}
