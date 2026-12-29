import type { AiRecommendationEntry } from "@/types";

export interface AiStreamHistoryItem {
  role: "user" | "assistant";
  content: string;
}

export interface StreamAiHandlers {
  onDelta: (text: string) => void;
  onRecommendations: (recommendations: AiRecommendationEntry[]) => void;
  onDone?: (meta: { model?: string }) => void;
  onError: (message: string) => void;
}

function dispatchSseFrame(
  rawFrame: string,
  handlers: StreamAiHandlers,
): boolean {
  const lines = rawFrame.split("\n");
  let eventName = "message";
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith("event:")) {
      eventName = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trimStart());
    }
  }

  if (dataLines.length === 0) return false;
  const rawPayload = dataLines.join("\n");

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(rawPayload) as Record<string, unknown>;
  } catch {
    return false;
  }

  if (eventName === "delta" && typeof parsed.text === "string") {
    handlers.onDelta(parsed.text);
    return false;
  }

  if (
    eventName === "recommendations" &&
    Array.isArray(parsed.recommendations)
  ) {
    handlers.onRecommendations(
      parsed.recommendations as AiRecommendationEntry[],
    );
    return false;
  }

  if (eventName === "error") {
    const message =
      typeof parsed.message === "string" && parsed.message.trim().length > 0
        ? parsed.message
        : "AI assistant is temporarily unavailable.";
    handlers.onError(message);
    return true;
  }

  if (eventName === "done") {
    handlers.onDone?.({
      model: typeof parsed.model === "string" ? parsed.model : undefined,
    });
    return true;
  }

  return false;
}

export async function streamAiRecommendations(params: {
  query: string;
  history?: AiStreamHistoryItem[];
  signal?: AbortSignal;
  handlers: StreamAiHandlers;
}): Promise<void> {
  const { query, history, signal, handlers } = params;

  let response: Response;
  try {
    response = await fetch("/api/v1/ai/recommendations/stream", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      credentials: "same-origin",
      body: JSON.stringify({ query, history }),
      signal,
    });
  } catch (err: unknown) {
    if (
      signal?.aborted ||
      (err instanceof Error && err.name === "AbortError")
    ) {
      return;
    }
    handlers.onError("Unable to reach AI Discovery Assistant right now.");
    return;
  }

  if (!response.ok) {
    let message = "AI assistant is temporarily unavailable.";
    try {
      const errorJson = (await response.json()) as { message?: string };
      if (typeof errorJson.message === "string" && errorJson.message.trim()) {
        message = errorJson.message;
      }
    } catch {
      // Fall back to generic message when body is non-JSON
    }
    handlers.onError(message);
    return;
  }

  if (!response.body) {
    handlers.onError("Streaming response is unavailable.");
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let receivedTerminalEvent = false;

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");

      let separatorIndex = buffer.indexOf("\n\n");
      while (separatorIndex !== -1) {
        const frame = buffer.slice(0, separatorIndex).trim();
        buffer = buffer.slice(separatorIndex + 2);
        if (frame.length > 0 && dispatchSseFrame(frame, handlers)) {
          receivedTerminalEvent = true;
        }
        separatorIndex = buffer.indexOf("\n\n");
      }
    }

    buffer += decoder.decode().replace(/\r\n/g, "\n");
    const remainder = buffer.trim();
    if (remainder.length > 0 && dispatchSseFrame(remainder, handlers)) {
      receivedTerminalEvent = true;
    }

    if (!receivedTerminalEvent && !signal?.aborted) {
      handlers.onDone?.({});
    }
  } catch (err: unknown) {
    if (
      signal?.aborted ||
      (err instanceof Error && err.name === "AbortError")
    ) {
      return;
    }
    handlers.onError("AI stream was interrupted. Please try again.");
  } finally {
    reader.releaseLock();
  }
}
