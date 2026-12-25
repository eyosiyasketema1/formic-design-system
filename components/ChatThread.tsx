"use client";
import { useState, type CSSProperties, type ReactNode } from "react";
import { fadeUp, StreamCaret, StreamText } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * CHAT THREAD
 * A conversation column: user messages as right-aligned
 * bubbles, assistant replies flat on the canvas. The final
 * assistant message streams in word by word — embed richer
 * replies (StreamingText, ToolCalls, AskUserQuestions) as
 * MessageBubble children in a real app.
 * ───────────────────────────────────────────────────────── */
export type ChatRole = "user" | "assistant";
export type ChatMessage = { id: string; role: ChatRole; text: string };
const DEFAULT_MESSAGES: ChatMessage[] = [
  { id: "m1", role: "user", text: "Which proposal should we chase this week?" },
  {
    id: "m2",
    role: "assistant",
    text: "Northwind Bank. Their brand refresh is the largest open proposal at ETB 724,000, and their legal team signed off on Friday.",
  },
  { id: "m3", role: "user", text: "Draft the follow-up." },
  {
    id: "m4",
    role: "assistant",
    text: "Here it is: thank them for the sign-off, confirm the two phases starting 6 October, and ask for the purchase order so phase one can be invoiced.",
  },
];
export function MessageBubble({
  role,
  className = "",
  style,
  children,
}: {
  role: ChatRole;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  if (role === "user") {
    return (
      <div className={`flex justify-end ${className}`} style={style}>
        <div className="max-w-[85%] rounded-card rounded-br-sm bg-inset px-3.5 edge-x py-2 text-body leading-relaxed text-ink shadow-hairline">
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className={`text-body leading-relaxed text-ink ${className}`} style={style}>
      {children}
    </div>
  );
}
export default function ChatThread({
  messages = DEFAULT_MESSAGES,
  streamLast = true,
  onDone,
}: {
  /** the conversation; defaults to demo content */
  messages?: ChatMessage[];
  /** stream the final assistant message in word by word */
  streamLast?: boolean;
  /** called once the streamed message settles */
  onDone?: () => void;
} = {}) {
  const last = messages[messages.length - 1];
  const streamed = streamLast && last?.role === "assistant";
  const [done, setDone] = useState(!streamed);
  return (
    <div className="flex w-full max-w-105 flex-col gap-4">
      {messages.map((message, index) => {
        const isStreaming = streamed && index === messages.length - 1;
        return (
          <MessageBubble
            key={message.id}
            role={message.role}
            style={fadeUp(index, { duration: 350, stagger: 120 })}
          >
            {isStreaming ? (
              <span aria-live="polite" aria-busy={!done}>
                <StreamText
                  text={message.text}
                  onDone={() => {
                    setDone(true);
                    onDone?.();
                  }}
                />
                {!done && <StreamCaret />}
              </span>
            ) : (
              message.text
            )}
          </MessageBubble>
        );
      })}
    </div>
  );
}
