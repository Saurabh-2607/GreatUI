import { notFound } from "next/navigation";
import { components } from "@/lib/registry";
import PreviewClient from "./preview-client";

interface PreviewPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  if (process.env.NODE_ENV !== "development") return [];
  return components.map((c) => ({ slug: c.slug }));
}

export default async function PreviewPage({ params }: PreviewPageProps) {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const { slug } = await params;
  const component = components.find((c) => c.slug === slug);

  if (!component) {
    notFound();
  }

  return <PreviewClient slug={slug} componentName={component.name} />;
}
