import React, { useState } from 'react';
import hljs from 'highlight.js';

interface CodeBlockProps {
  code: string;
  language?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language = 'plaintext' }) => {
  const [copied, setCopied] = useState(false);

  const highlighted = hljs.highlight(code, { language: language || 'plaintext' }).value;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="code-block my-3 rounded-lg overflow-hidden border border-hex-border group">
      <div className="flex items-center justify-between px-3 py-2 bg-hex-dark border-b border-hex-border">
        <span className="text-xs text-hex-muted font-mono">{language}</span>
        <button
          onClick={handleCopy}
          className="copy-btn opacity-0 transition-opacity text-xs text-hex-muted hover:text-hex-red flex items-center gap-1"
        >
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
      <pre className="m-0 overflow-x-auto">
        <code 
          className="hljs text-sm block p-4"
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
      </pre>
    </div>
  );
};

