import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "./CodeBlock";
import type { Message } from "@/types";

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };


  const formatOutput = (text: string) => {
    try {
      const parsed = JSON.parse(text);

      return (
        <pre className="
          text-xs
          font-mono
          whitespace-pre-wrap
          break-all
          overflow-hidden
          bg-black/20
          rounded-lg
          p-3
        ">
          {JSON.stringify(parsed, null, 2)}
        </pre>
      );

    } catch {
      return null;
    }
  };

  const [showRaw, setShowRaw] = useState(false);

  const tryParseAkiraResult = (text: string) => {
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object" && "rawReport" in parsed && "hasSummary" in parsed) {
        return parsed as { summary: string | null; rawReport: string; hasSummary: boolean };
      }
    } catch {
      // not this shape
    }
    return null;
  };

  const renderContent = (text: string) => {
    const akiraResult = tryParseAkiraResult(text);

    if (akiraResult) {
      const { summary, rawReport, hasSummary, hasReport } = akiraResult as any;
      return (
        <div>
          {hasSummary && summary ? (
            <div className="break-words overflow-hidden max-w-full markdown-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{summary}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-xs text-hex-muted italic mb-2">
              {hasReport
                ? "I couldn't generate a response for this — here's the full report below."
                : "I couldn't generate a response for this."}
            </p>
          )}

          {hasReport && (
            <>
              <button
                onClick={() => setShowRaw((prev) => !prev)}
                className="text-xs text-hex-red hover:underline mt-2"
              >
                {showRaw ? "Hide full report" : "Show full report"}
              </button>

              {showRaw && (
                <div className="mt-2 break-words overflow-hidden max-w-full markdown-body border-t border-hex-border pt-2">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{rawReport}</ReactMarkdown>
                </div>
              )}
            </>
          )}
        </div>
      );
    }

    const jsonOutput = formatOutput(text);

    if (jsonOutput) {
      return jsonOutput;
    }

    return (
      <div className="break-words overflow-hidden max-w-full markdown-body">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            code({ className, children, ...props }: any) {
              const match = /language-(\w+)/.exec(className || "");
              const isBlock = match || String(children).includes("\n");
              if (isBlock) {
                return (
                  <CodeBlock
                    code={String(children).replace(/\n$/, "")}
                    language={match ? match[1] : undefined}
                  />
                );
              }
              return (
                <code className="bg-hex-code px-1 rounded font-mono text-sm" {...props}>
                  {children}
                </code>
              );
            },
            h1: ({ children }) => <h1 className="text-2xl font-bold mt-6 mb-4">{children}</h1>,
            h2: ({ children }) => <h2 className="text-xl font-semibold mt-5 mb-3">{children}</h2>,
            h3: ({ children }) => <h3 className="text-lg font-semibold mt-4 mb-2">{children}</h3>,
            strong: ({ children }) => <strong>{children}</strong>,
            ul: ({ children }) => <ul className="list-disc ml-5 my-2 space-y-1">{children}</ul>,
            ol: ({ children }) => <ol className="list-decimal ml-5 my-2 space-y-1">{children}</ol>,
            li: ({ children }) => <li>{children}</li>,
            p: ({ children }) => <p className="my-2">{children}</p>,
            table: ({ children }) => (
              <div className="overflow-x-auto my-3">
                <table className="min-w-full border border-hex-border text-sm">{children}</table>
              </div>
            ),
            thead: ({ children }) => <thead className="bg-hex-panel">{children}</thead>,
            th: ({ children }) => <th className="border border-hex-border px-2 py-1 text-left font-semibold">{children}</th>,
            td: ({ children }) => <td className="border border-hex-border px-2 py-1">{children}</td>,
          }}
        >
          {text}
        </ReactMarkdown>
      </div>
    );
  };

  return (

    <div
      className={`
        flex
        items-start
        gap-3
        mb-6
        min-w-0
        max-w-full
        ${isUser ? "flex-row-reverse" : ""}
      `}
    >

      <div
        className={`
          w-7
          h-7
          rounded-lg
          flex
          items-center
          justify-center
          flex-shrink-0
          mt-1
          border

          ${
            isUser
              ? "bg-hex-red/10 border-hex-red/30"
              : "bg-hex-panel border-hex-border"
          }
        `}
      >

        {
          isUser
            ?
            <span className="text-xs font-bold text-hex-red">
              U
            </span>
            :
            <span className="text-hex-red text-xs font-bold">
              H
            </span>
        }

      </div>



      <div
        className="
          group
          relative
          max-w-[85%]
          min-w-0
          overflow-hidden
        "
      >

        <div
          className={`
            rounded-xl
            px-4
            py-3
            border
            max-w-full
            break-words
            whitespace-pre-wrap
            overflow-hidden

            ${
              isUser
                ?
                "bg-hex-red/5 border-hex-red/20 text-hex-text"
                :
                "bg-hex-panel border-hex-border text-hex-text"
            }
          `}
        >

          {renderContent(message.content)}

        </div>



        <div
          className={`
            flex
            gap-2
            mt-1
            opacity-0
            group-hover:opacity-100
            transition-opacity

            ${
              isUser
                ? "justify-end"
                : ""
            }
          `}
        >

          <button
            onClick={handleCopy}
            className="
              text-hex-muted
              hover:text-hex-red
              text-xs
            "
          >
            {
              copied
                ? "✓ Copied"
                : "Copy"
            }
          </button>

        </div>

      </div>

    </div>
  );
};
