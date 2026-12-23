import type { UIMessageChunk } from "ai";

export function chatStream(chunks: UIMessageChunk[]) {
  return chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("") + "data: [DONE]\n\n";
}

export function textReply(text: string) {
  return chatStream([
    { type: "start", messageId: "assistant-reply" },
    { type: "text-start", id: "text-1" },
    { type: "text-delta", id: "text-1", delta: text },
    { type: "text-end", id: "text-1" },
    { type: "finish", finishReason: "stop" },
  ]);
}

export const streamHeaders = {
  "Content-Type": "text/event-stream",
  "x-vercel-ai-ui-message-stream": "v1",
};
