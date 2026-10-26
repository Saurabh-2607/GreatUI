"use client";

import React, { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PropsProvider, useProps } from "@/lib/PropsContext";
import ComponentPreviewRenderer from "@/components/site/ComponentPreviewRenderer";

function PropSynchronizer() {
  const searchParams = useSearchParams();
  const { setProp } = useProps();

  useEffect(() => {
    if (!searchParams) return;
    searchParams.forEach((value, key) => {
      if (key === "theme" || key === "bg") return;
      let parsed: unknown = value;
      if (value === "true") parsed = true;
      else if (value === "false") parsed = false;
      else if (!isNaN(Number(value)) && value.trim() !== "") {
        parsed = Number(value);
      }
      setProp(key, parsed);
    });
  }, [searchParams, setProp]);

  return null;
}

function ThemeSynchronizer() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const theme = searchParams?.get("theme");
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.remove("dark");
    } else if (theme === "dark") {
      root.classList.add("dark");
    }
  }, [searchParams]);

  return null;
}

function PreviewContent({ slug }: { slug: string }) {
  const searchParams = useSearchParams();
  const customBg = searchParams?.get("bg");

  return (
    <main
      className="fixed inset-0 flex h-screen w-screen items-center justify-center overflow-hidden bg-white text-neutral-900 select-none dark:bg-neutral-950 dark:text-white"
      style={customBg ? { background: customBg } : undefined}
    >
      <style>{`
        html, body {
          overflow: hidden !important;
          margin: 0 !important;
          padding: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
        }
        .fixed.bottom-1.left-1 {
          display: none !important;
        }
      `}</style>
      <Suspense fallback={null}>
        <ThemeSynchronizer />
        <PropSynchronizer />
      </Suspense>
      <div className="relative flex h-full w-full items-center justify-center">
        <ComponentPreviewRenderer slug={slug} />
      </div>
    </main>
  );
}

export default function PreviewClient({
  slug,
}: {
  slug: string;
  componentName: string;
}) {
  return (
    <PropsProvider slug={slug}>
      <PreviewContent slug={slug} />
    </PropsProvider>
  );
}
