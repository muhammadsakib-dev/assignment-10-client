"use client";

import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import type { RefObject } from "react";
import { buttonVariants } from "@/components/ui/button";
import type { AiRecommendationEntry } from "@/types";
import { AiChatProductCard } from "./AiChatProductCard";

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  query?: string;
  recommendations?: AiRecommendationEntry[];
  isError?: boolean;
}

const STARTER_PROMPTS = [
  "SaaS Figma UI kit",
  "Next.js storefront",
  "TypeScript handbook",
  "Dashboard icons",
] as const;

interface AiChatThreadProps {
  messages: AiChatMessage[];
  isPending: boolean;
  messagesEndRef: RefObject<HTMLDivElement | null>;
  onSelectPrompt: (prompt: string) => void;
  onProductNavigate: () => void;
}

export function AiChatThread({
  messages,
  isPending,
  messagesEndRef,
  onSelectPrompt,
  onProductNavigate,
}: AiChatThreadProps) {
  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
      {/* Persistent Welcome & Starter Prompts */}
      <div className="rounded-xl border border-border bg-surface-subtle/70 p-3.5">
        <p className="text-xs leading-relaxed text-foreground">
          Describe what you&apos;re building, designing, or learning, and
          I&apos;ll recommend verified PixelMart digital assets from our
          catalog.
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isPending}
              onClick={() => onSelectPrompt(prompt)}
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
                onClick={onProductNavigate}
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
                    onNavigate={onProductNavigate}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}

      {/* Pending Typing Indicator */}
      {isPending && (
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
  );
}
