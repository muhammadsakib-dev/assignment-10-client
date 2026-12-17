"use client";

import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, Bot, Loader2, Search, X } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { ProductCard, ProductCardSkeleton } from "@/components/shared";
import { Button, buttonVariants } from "@/components/ui/button";
import { ApiClientError, apiFetch } from "@/lib/api";
import type { AiRecommendationResponse } from "@/types";

const SAMPLE_PROMPTS = [
  "SaaS Figma kit",
  "Next.js storefront",
  "TypeScript ebook",
] as const;

const SKELETON_KEYS = ["ai-sk-1", "ai-sk-2", "ai-sk-3"] as const;

export function AiDiscoverySection() {
  const [queryInput, setQueryInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [lastSubmittedQuery, setLastSubmittedQuery] = useState("");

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
  });

  const runRecommendation = (rawQuery: string) => {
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
    setQueryInput(trimmed);
    setLastSubmittedQuery(trimmed);
    aiMutation.mutate(trimmed);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runRecommendation(queryInput);
  };

  const result = aiMutation.data;
  const recommendations = result?.recommendations ?? [];
  const errorMessage =
    aiMutation.error instanceof ApiClientError
      ? aiMutation.error.message
      : "AI recommendation service is temporarily unavailable.";

  const hasExpandedPanel =
    aiMutation.isPending || aiMutation.isError || Boolean(result);

  return (
    <section
      aria-label="AI Product Discovery"
      className="border-b border-border bg-surface-subtle/50"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="max-w-lg">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-primary">
              <Bot className="size-3.5" aria-hidden="true" />
              <span>AI Discovery Assistant</span>
            </p>
            <h2 className="mt-1 font-heading text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              Describe what you’re building to get matched assets
            </h2>
          </div>

          <div className="w-full space-y-2 lg:max-w-xl">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex items-center gap-2 rounded-lg border border-input bg-card p-1.5 shadow-2xs focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/20"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2 pl-2">
                <Search
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={queryInput}
                  disabled={aiMutation.isPending}
                  onChange={(e) => {
                    setQueryInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="e.g. Fintech dashboard UI kit with dark mode..."
                  aria-label="Describe the digital product you need"
                  className="h-8 w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                {queryInput.length > 0 && !aiMutation.isPending && (
                  <button
                    type="button"
                    onClick={() => {
                      setQueryInput("");
                      setValidationError(null);
                    }}
                    aria-label="Clear AI search"
                    className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <Button
                type="submit"
                size="sm"
                disabled={aiMutation.isPending}
                className="h-8 shrink-0 gap-1.5 rounded-md bg-primary px-3.5 text-xs font-medium text-primary-foreground hover:bg-primary-hover"
              >
                {aiMutation.isPending ? (
                  <>
                    <Loader2
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                    Matching...
                  </>
                ) : (
                  <span>Ask AI</span>
                )}
              </Button>
            </form>

            {validationError && (
              <p className="text-xs text-destructive">{validationError}</p>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground">Try:</span>
              {SAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={aiMutation.isPending}
                  onClick={() => runRecommendation(prompt)}
                  className="rounded-md border border-border bg-card/80 px-2 py-0.5 text-[11px] font-medium text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Expandable Results / Loading / Error Container */}
        {hasExpandedPanel && (
          <div className="mt-6 rounded-xl border border-border bg-card p-5 sm:p-6">
            {aiMutation.isPending && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {SKELETON_KEYS.map((key) => (
                  <ProductCardSkeleton key={key} />
                ))}
              </div>
            )}

            {aiMutation.isError && !aiMutation.isPending && (
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className="mt-0.5 size-5 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-heading text-sm font-semibold text-foreground">
                      Could not fetch AI recommendations
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {errorMessage}
                    </p>
                  </div>
                </div>

                <Link
                  href={
                    lastSubmittedQuery
                      ? `/explore?q=${encodeURIComponent(lastSubmittedQuery)}`
                      : "/explore"
                  }
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "h-9 shrink-0 gap-1.5 text-xs",
                  })}
                >
                  Search in Explore instead
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}

            {result && !aiMutation.isPending && !aiMutation.isError && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-subtle/60 px-4 py-3">
                  <p className="text-sm text-foreground">{result.summary}</p>
                  <button
                    type="button"
                    onClick={() => aiMutation.reset()}
                    className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Dismiss
                  </button>
                </div>

                {recommendations.length > 0 && (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {recommendations.slice(0, 3).map((entry) => (
                      <div
                        key={entry.product._id}
                        className="flex flex-col gap-2.5"
                      >
                        <ProductCard product={entry.product} />
                        <p className="rounded-md border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                          <strong className="font-medium text-foreground">
                            Why it matches:
                          </strong>{" "}
                          {entry.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
