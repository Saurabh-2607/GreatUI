import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { TextMorph } from "torph/react";
import { CopyCheckIcon } from "@/components/site/Icons";
import Sidebar from "@/components/site/Sidebar";
import SidebarToggle from "@/components/site/SidebarToggle";
import CarbonAds from "@/components/site/CarbonAds";
import { BASE_URL, getLanguageAlternates } from "@/lib/i18n-seo";
import { ViewerProvider, useViewer } from "@/lib/viewer-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/mcp")({
  head: () => {
    const baseUrl = BASE_URL.replace(/\/$/, "");
    const title = "MCP Server - Great UI";
    const description =
      "Use the shadcn MCP server with Great UI to browse, search, and install components directly from Claude Code, Cursor, VS Code, Codex, and OpenCode.";
    const ogImage = `${baseUrl}/og/components.png`;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: "MCP Server | Great UI" },
        { property: "og:description", content: description },
        { property: "og:image", content: ogImage },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: "MCP Server | Great UI" },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: ogImage },
      ],
      links: [
        { rel: "canonical", href: `${baseUrl}/mcp` },
        ...Object.entries(getLanguageAlternates("/mcp")).map(
          ([hrefLang, href]) => ({
            rel: "alternate",
            hrefLang,
            href,
          }),
        ),
      ],
    };
  },
  component: McpPage,
});

type ClientId = "claude" | "cursor" | "vscode" | "codex" | "opencode";

const CLIENTS: { id: ClientId; label: string; icon: React.ReactNode }[] = [
  {
    id: "claude",
    label: "Claude Code",
    icon: (
      <img
        src="https://svgl.app/library/claude-ai-icon.svg"
        alt=""
        className="h-3.5 w-3.5 shrink-0"
      />
    ),
  },
  {
    id: "cursor",
    label: "Cursor",
    icon: (
      <>
        <img
          src="https://svgl.app/library/cursor_light.svg"
          alt=""
          className="h-3.5 w-3.5 shrink-0 dark:hidden"
        />
        <img
          src="https://svgl.app/library/cursor_dark.svg"
          alt=""
          className="hidden h-3.5 w-3.5 shrink-0 dark:block"
        />
      </>
    ),
  },
  {
    id: "vscode",
    label: "VS Code",
    icon: (
      <img
        src="https://svgl.app/library/vscode.svg"
        alt=""
        className="h-3.5 w-3.5 shrink-0"
      />
    ),
  },
  {
    id: "codex",
    label: "Codex",
    icon: (
      <>
        <img
          src="https://svgl.app/library/openai.svg"
          alt=""
          className="h-3.5 w-3.5 shrink-0 dark:hidden"
        />
        <img
          src="https://svgl.app/library/openai_dark.svg"
          alt=""
          className="hidden h-3.5 w-3.5 shrink-0 dark:block"
        />
      </>
    ),
  },
  {
    id: "opencode",
    label: "OpenCode",
    icon: (
      <>
        <img
          src="https://svgl.app/library/opencode.svg"
          alt=""
          className="h-3.5 w-3.5 shrink-0 dark:hidden"
        />
        <img
          src="https://svgl.app/library/opencode-dark.svg"
          alt=""
          className="hidden h-3.5 w-3.5 shrink-0 dark:block"
        />
      </>
    ),
  },
];

const COMPONENTS_JSON = `{
  "registries": {
    "@great-ui": "https://great-ui.com/r/{name}.json"
  }
}`;

const CODEX_CONFIG = `[mcp_servers.shadcn]
command = "npx"
args = ["shadcn@latest", "mcp"]`;

const MCP_PAGE_MARKDOWN = `# MCP Server - Great UI

Connect Great UI to your AI coding assistant using the shadcn MCP server to browse, search, and install components directly from your editor.

## 1. Configure your registry

Add the \`@great-ui\` registry to your project's \`components.json\` file:

\`\`\`json
${COMPONENTS_JSON}
\`\`\`

## 2. Initialize the MCP server

Run the following command for your client:

- **Claude Code**: \`npx shadcn@latest mcp init --client claude\`
- **Cursor**: \`npx shadcn@latest mcp init --client cursor\`
- **VS Code**: \`npx shadcn@latest mcp init --client vscode\`
- **OpenCode**: \`npx shadcn@latest mcp init --client opencode\`
- **Codex** (\`~/.codex/config.toml\`):

\`\`\`toml
${CODEX_CONFIG}
\`\`\`

## 3. Example prompts

- "Show me the components in the @great-ui registry"
- "Install the fluid-app-dock component from @great-ui"
- "Create a landing page hero using items from @great-ui"

Registry index: https://great-ui.com/r/registry.json
`;

function CodeBlock({ code, filename }: { code: string; filename?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900/70">
      {filename && (
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2 text-xs font-medium text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
          <span className="flex items-center gap-2 font-mono">
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="4 17 10 11 4 5" />
              <line x1="12" x2="20" y1="19" y2="19" />
            </svg>
            {filename}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
          >
            {copied ? (
              <>
                <svg
                  className="h-3.5 w-3.5 text-emerald-500"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Copied
              </>
            ) : (
              <>
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
                Copy
              </>
            )}
          </button>
        </div>
      )}
      <div className="relative flex items-center justify-between px-4 py-3">
        <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-neutral-800 sm:text-sm dark:text-neutral-200">
          <code>{code}</code>
        </pre>
        {!filename && (
          <button
            type="button"
            onClick={handleCopy}
            className="ml-4 shrink-0 rounded-md p-1.5 text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            aria-label="Copy command"
          >
            {copied ? (
              <svg
                className="h-4 w-4 text-emerald-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

function McpPage() {
  return (
    <ViewerProvider>
      <McpPageContent />
    </ViewerProvider>
  );
}

function McpPageContent() {
  const [activeClient, setActiveClient] = useState<ClientId>("claude");
  const [pageCopied, setPageCopied] = useState(false);
  const { isSidebarOpen, setIsSidebarOpen } = useViewer();

  const handleCopyPage = () => {
    navigator.clipboard.writeText(MCP_PAGE_MARKDOWN);
    setPageCopied(true);
    setTimeout(() => setPageCopied(false), 1800);
  };

  const initCommand =
    activeClient === "codex"
      ? CODEX_CONFIG
      : `npx shadcn@latest mcp init --client ${activeClient}`;

  return (
    <div className="relative flex h-screen w-full overflow-hidden bg-white text-neutral-900 dark:bg-[#0a0a0a] dark:text-white">
      <div
        className={`fixed inset-0 z-50 flex p-4 transition-all duration-300 lg:hidden ${
          isSidebarOpen
            ? "pointer-events-auto visible"
            : "pointer-events-none invisible"
        }`}
      >
        <div
          role="presentation"
          aria-hidden="true"
          className={`fixed inset-0 bg-black/20 backdrop-blur-xs transition-opacity duration-300 dark:bg-black/50 ${
            isSidebarOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setIsSidebarOpen(false)}
        />
        <div
          className={`pointer-events-auto relative z-10 h-full w-72 overflow-hidden rounded-2xl bg-neutral-100 p-4 transition-all duration-300 ease-in-out sm:w-80 dark:bg-[#141414] ${
            isSidebarOpen
              ? "translate-x-0 opacity-100"
              : "-translate-x-[calc(100%+1.5rem)] opacity-0"
          }`}
        >
          <Sidebar activeSlug="" />
        </div>
      </div>

      <aside
        aria-label="Navigation sidebar"
        className={`relative hidden h-full shrink-0 overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:block ${
          isSidebarOpen ? "w-64 xl:w-72" : "w-0"
        }`}
      >
        <div
          inert={!isSidebarOpen}
          className="absolute inset-y-0 right-0 flex w-64 flex-col overflow-hidden bg-white xl:w-72 dark:bg-[#0a0a0a]"
        >
          <div className="flex shrink-0 items-center justify-between px-4 pt-4 pb-2">
            <Link
              to="/"
              className="flex items-center gap-2 transition-opacity hover:opacity-85"
            >
              <img
                src="/Great-UI.png"
                alt="Great UI"
                className="h-6 w-auto object-contain"
              />
              <span className="font-tt text-2xl leading-none font-bold tracking-tight text-neutral-900 uppercase dark:text-white">
                Great <span className="text-[#f6821f]">UI</span>
              </span>
            </Link>
            <SidebarToggle
              isOpen={isSidebarOpen}
              onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
              className="!h-8 !w-8 !rounded-lg border border-neutral-200/70 !bg-transparent shadow-none hover:!bg-neutral-100 dark:border-neutral-800/70 dark:hover:!bg-neutral-900"
            />
          </div>

          <div className="relative min-h-0 flex-1 overflow-hidden px-2">
            <Sidebar activeSlug="" />
          </div>
        </div>
      </aside>

      <section className="relative flex h-full min-w-0 flex-1 flex-col px-2 pb-2 md:px-3 md:pb-3">
        <div className="flex shrink-0 items-center justify-between px-1 pt-4 pb-2">
          <div className="flex items-center">
            <AnimatePresence initial={false}>
              {!isSidebarOpen && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 42, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="shrink-0 overflow-hidden"
                >
                  <div className="w-8">
                    <SidebarToggle
                      isOpen={isSidebarOpen}
                      onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
                      className="!h-8 !w-8 !rounded-lg border border-neutral-200/70 !bg-transparent shadow-none hover:!bg-neutral-100 dark:border-neutral-800/70 dark:hover:!bg-neutral-900"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200/70 text-neutral-600 hover:bg-neutral-100 lg:hidden dark:border-neutral-800/70 dark:text-neutral-300 dark:hover:bg-neutral-900"
              aria-label="Open sidebar"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" x2="21" y1="6" y2="6" />
                <line x1="3" x2="21" y1="12" y2="12" />
                <line x1="3" x2="21" y1="18" y2="18" />
              </svg>
            </button>
            <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
              MCP Server
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyPage}
            className="flex h-8 items-center justify-start gap-1.5 rounded-lg bg-neutral-100 px-2.5 text-[13px] font-medium whitespace-nowrap text-neutral-700 transition-colors hover:bg-neutral-200 dark:bg-[#222] dark:text-neutral-200 dark:hover:bg-[#2a2a2a]"
          >
            <CopyCheckIcon copied={pageCopied} className="size-3.5" />
            <TextMorph as="span" ease={{ stiffness: 220, damping: 22 }}>
              {pageCopied ? "Copied for agent" : "Copy for your agent"}
            </TextMorph>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-neutral-200/80 bg-white px-4 py-10 sm:px-8 md:py-12 lg:px-12 dark:border-neutral-800/80 dark:bg-neutral-950">
          <article className="mx-auto max-w-3xl">
            <header className="flex flex-col items-start gap-3 border-b border-neutral-200 pb-10 dark:border-neutral-800">
              <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl md:text-5xl dark:text-neutral-100">
                MCP Server
              </h1>
              <p className="text-base text-neutral-600 sm:text-lg dark:text-neutral-400">
                Connect Great UI to your AI coding assistant using the shadcn
                MCP server to browse, search, and install components directly
                from your editor.
              </p>
            </header>

            <div className="mt-10 flex flex-col gap-10">
              <section className="flex flex-col gap-4">
                <h2 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl dark:text-neutral-100">
                  1. Configure your registry
                </h2>
                <p className="text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-400">
                  Add the{" "}
                  <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
                    @great-ui
                  </code>{" "}
                  registry to your project&apos;s{" "}
                  <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
                    components.json
                  </code>{" "}
                  file:
                </p>
                <CodeBlock filename="components.json" code={COMPONENTS_JSON} />
              </section>

              <section className="flex flex-col gap-4">
                <h2 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl dark:text-neutral-100">
                  2. Initialize the MCP server
                </h2>
                <p className="text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-400">
                  Select your AI client and follow the setup step below:
                </p>

                <div className="flex flex-wrap gap-1.5 rounded-xl border border-neutral-200 bg-neutral-100/70 p-1 dark:border-neutral-800 dark:bg-neutral-900/60">
                  {CLIENTS.map((client) => (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => setActiveClient(client.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                        activeClient === client.id
                          ? "bg-white text-neutral-900 shadow-xs dark:bg-neutral-800 dark:text-neutral-100"
                          : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200",
                      )}
                    >
                      {client.icon}
                      {client.label}
                    </button>
                  ))}
                </div>

                {activeClient === "codex" ? (
                  <div className="flex flex-col gap-3">
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      Add the following configuration to{" "}
                      <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
                        ~/.codex/config.toml
                      </code>
                      , then restart Codex:
                    </p>
                    <CodeBlock
                      filename="~/.codex/config.toml"
                      code={initCommand}
                    />
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      Run the following command in your project:
                    </p>
                    <CodeBlock code={initCommand} />
                    {activeClient === "claude" && (
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        Restart Claude Code. You can run{" "}
                        <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
                          /mcp
                        </code>{" "}
                        to verify the server connection.
                      </p>
                    )}
                    {activeClient === "cursor" && (
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        Open <strong>Cursor Settings</strong> and enable the MCP
                        server for shadcn.
                      </p>
                    )}
                    {activeClient === "vscode" && (
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        Open{" "}
                        <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
                          .vscode/mcp.json
                        </code>{" "}
                        and click <strong>Start</strong> next to the shadcn
                        server.
                      </p>
                    )}
                    {activeClient === "opencode" && (
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        Restart OpenCode to load the shadcn MCP server.
                      </p>
                    )}
                  </div>
                )}
              </section>

              <section className="flex flex-col gap-4">
                <h2 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl dark:text-neutral-100">
                  3. Example prompts
                </h2>
                <p className="text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-400">
                  Once connected, try asking your assistant:
                </p>
                <ul className="flex flex-col gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300">
                  <li>
                    • &ldquo;Show me the components in the @great-ui
                    registry&rdquo;
                  </li>
                  <li>
                    • &ldquo;Install the fluid-app-dock component from
                    @great-ui&rdquo;
                  </li>
                  <li>
                    • &ldquo;Create a landing page hero using items from
                    @great-ui&rdquo;
                  </li>
                </ul>
              </section>

              <section className="flex flex-col gap-3 border-t border-neutral-200 pt-8 dark:border-neutral-800">
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  Registry index:{" "}
                  <a
                    href="/r/registry.json"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs underline underline-offset-4 hover:text-neutral-900 dark:hover:text-neutral-100"
                  >
                    https://great-ui.com/r/registry.json
                  </a>
                </p>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  Browse all components in the{" "}
                  <Link
                    to="/components"
                    className="font-medium text-neutral-900 underline underline-offset-4 dark:text-neutral-100"
                  >
                    Components directory
                  </Link>
                  .
                </p>
              </section>
            </div>

            <div className="mt-12">
              <CarbonAds />
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
