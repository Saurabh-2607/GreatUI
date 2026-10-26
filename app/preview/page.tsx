import { notFound } from "next/navigation";
import Link from "next/link";
import { components } from "@/lib/registry";

export default function PreviewsIndexPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <div className="min-h-screen bg-neutral-950 p-8 font-sans text-neutral-100">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 border-b border-neutral-800 pb-5">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Component Previews (Screen Recording Mode)
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            Development-only full-screen previews for recording clean preview
            videos. Click any component below to open its full-screen canvas.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
          {components.map((c) => (
            <Link
              key={c.slug}
              href={`/preview/${c.slug}`}
              className="group flex flex-col rounded-xl border border-neutral-800/80 bg-neutral-900/60 p-4 transition-all hover:border-neutral-700 hover:bg-neutral-800/80"
            >
              <span className="font-mono text-xs tracking-wider text-neutral-500 uppercase">
                {c.category}
              </span>
              <span className="mt-1 text-sm font-semibold text-white group-hover:text-emerald-400">
                {c.name}
              </span>
              <span className="mt-1 font-mono text-[11px] text-neutral-400">
                /preview/{c.slug}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
