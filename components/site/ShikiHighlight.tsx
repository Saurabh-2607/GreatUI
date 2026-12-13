"use client";

import { useEffect, useState } from "react";
import type { Highlighter } from "shiki/bundle/web";
import { greatUiLight, greatUiDark } from "@/lib/themes";

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  if (import.meta.env.SSR) {
    return Promise.reject(new Error("Shiki highlighter is client-only"));
  }

  if (highlighterPromise) {
    return highlighterPromise;
  }

  const promise = import("shiki/bundle/web").then(({ createHighlighter }) =>
    createHighlighter({
      themes: [greatUiLight, greatUiDark],
      langs: [
        "typescript",
        "javascript",
        "tsx",
        "jsx",
        "css",
        "json",
        "bash",
        "markdown",
      ],
    }),
  );
  highlighterPromise = promise;
  return promise;
}

interface ShikiHighlightProps {
  code: string;
  lang?: string;
  className?: string;
  style?: React.CSSProperties;
}

export default function ShikiHighlight({
  code,
  lang = "tsx",
  className,
  style,
}: ShikiHighlightProps) {
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    getHighlighter()
      .then((highlighter) => {
        if (!isMounted) return;
        try {
          const highlighted = highlighter.codeToHtml(code, {
            lang,
            themes: {
              light: "great-ui-light",
              dark: "great-ui-dark",
            },
          });
          setHtml(highlighted);
        } catch (err) {
          console.error("Shiki highlighting error:", err);
        }
      })
      .catch((err) => {
        console.error("Failed to load Shiki highlighter:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [code, lang]);

  if (html) {
    return (
      <div
        className={className}
        style={style}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // Fallback while loading
  return (
    <pre className={className} style={style}>
      <code className="!font-mono">{code}</code>
    </pre>
  );
}
