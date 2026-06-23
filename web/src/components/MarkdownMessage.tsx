import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ComponentProps } from "react";

const components = {
  p: ({ children }: ComponentProps<"p">) => (
    <p className="mb-3 leading-relaxed text-zinc-200">{children}</p>
  ),
  h1: ({ children }: ComponentProps<"h1">) => (
    <h1 className="text-xl font-semibold mb-3 mt-4 text-white">{children}</h1>
  ),
  h2: ({ children }: ComponentProps<"h2">) => (
    <h2 className="text-lg font-semibold mb-2 mt-4 text-white">{children}</h2>
  ),
  h3: ({ children }: ComponentProps<"h3">) => (
    <h3 className="text-base font-semibold mb-2 mt-3 text-white">{children}</h3>
  ),
  ul: ({ children }: ComponentProps<"ul">) => (
    <ul className="list-disc list-inside mb-3 space-y-1 text-zinc-200 marker:text-zinc-500">
      {children}
    </ul>
  ),
  ol: ({ children }: ComponentProps<"ol">) => (
    <ol className="list-decimal list-inside mb-3 space-y-1 text-zinc-200 marker:text-zinc-500">
      {children}
    </ol>
  ),
  li: ({ children }: ComponentProps<"li">) => (
    <li className="leading-relaxed text-zinc-200">{children}</li>
  ),
  blockquote: ({ children }: ComponentProps<"blockquote">) => (
    <blockquote className="border-l-4 border-zinc-700 pl-4 my-3 italic py-2 rounded-r bg-zinc-900/60 text-zinc-300">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-4 border-zinc-800" />,
  a: ({ href, children }: ComponentProps<"a">) => (
    <a
      href={href}
      className="text-zinc-100 underline underline-offset-2 hover:text-white"
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ),
  code: ({ className, children, ...rest }: ComponentProps<"code"> & { inline?: boolean }) => {
    const match = /language-(\w+)/.exec(className ?? "");
    const isInline = !(rest as { node?: { position?: unknown } }).node;

    if (!isInline && match) {
      return (
        <div className="my-3 rounded-lg overflow-hidden border border-zinc-800 shadow-sm">
          <div className="px-4 py-1.5 text-xs font-medium border-b border-zinc-800 bg-zinc-900 text-zinc-500">
            {match[1]}
          </div>
          <pre className="p-4 overflow-x-auto text-sm bg-zinc-950">
            <code className="text-zinc-200 font-mono">{children}</code>
          </pre>
        </div>
      );
    }

    return (
      <code
        className="px-1.5 py-0.5 rounded text-sm font-mono bg-zinc-800 text-zinc-100"
      >
        {children}
      </code>
    );
  },
  pre: ({ children }: ComponentProps<"pre">) => (
    <pre className="my-3 overflow-hidden rounded-lg">{children}</pre>
  ),
  table: ({ children }: ComponentProps<"table">) => (
    <div className="my-3 overflow-x-auto">
      <table className="w-full text-sm border-collapse border border-zinc-800">
        {children}
      </table>
    </div>
  ),
  th: ({ children }: ComponentProps<"th">) => (
    <th className="border border-zinc-800 px-3 py-2 bg-zinc-900 text-left font-medium text-zinc-200">
      {children}
    </th>
  ),
  td: ({ children }: ComponentProps<"td">) => (
    <td className="border border-zinc-800 px-3 py-2 text-zinc-300">{children}</td>
  )
};

interface MarkdownMessageProps {
  content: string;
}

export function MarkdownMessage({ content }: MarkdownMessageProps) {
  if (!content) return null;

  return (
    <div className="prose prose-invert prose-zinc max-w-none text-zinc-200">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
