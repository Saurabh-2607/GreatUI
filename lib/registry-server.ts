import { components as rawComponents, type Component } from "./registry";

const uiComponentSources = import.meta.glob<string>("/components/ui/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
});

const previewComponentSources = import.meta.glob<string>(
  "/components/site/previews/*.tsx",
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
);

function getComponentFileName(name: string): string {
  if (name.toLowerCase().includes("shader")) {
    return "PageTransitionShader.tsx";
  }
  if (name === "LinkedIn Card") return "LinkedinCard.tsx";
  if (name === "Twitter(X) Card") return "TwitterCard.tsx";

  let cleaned = name.replace(/\s+/g, "");
  if (cleaned.startsWith("ASCII")) {
    cleaned = "Ascii" + cleaned.substring(5);
  }
  return `${cleaned}.tsx`;
}

function getPreviewFileName(previewFile?: string, name?: string): string {
  if (previewFile) {
    return `${previewFile}.tsx`;
  }
  if (!name) return "";
  return `${name.replace(/\s+/g, "")}Preview.tsx`;
}

function cleanUsageCode(code: string): string {
  if (!code) return "";

  let cleaned = code;

  cleaned = cleaned.replace(
    /import\s+\{\s*useViewer\s*\}\s+from\s+["']@\/lib\/viewer-context["'];?\n?/g,
    "",
  );
  cleaned = cleaned.replace(
    /import\s+\{\s*useViewer\s*\}\s+from\s+["']\.\.\/\.\.\/lib\/viewer-context["'];?\n?/g,
    "",
  );

  cleaned = cleaned.replace(
    /from\s+["']\.\.\/\.\.\/ui\/([^"']+)["']/g,
    'from "@/components/ui/$1"',
  );
  cleaned = cleaned.replace(
    /from\s+["']\.\.\/ui\/([^"']+)["']/g,
    'from "@/components/ui/$1"',
  );

  cleaned = cleaned.replace(
    /const\s+\{\s*previewContainer\s*\}\s*=\s*useViewer\(\);?\n?/g,
    "",
  );

  cleaned = cleaned.replace(
    /if\s*\(\s*!previewContainer\s*\)\s*\{[\s\S]*?\}\n?/g,
    "",
  );

  cleaned = cleaned.replace(
    /const\s+scrollContainerRef\s*=\s*\{\s*current:\s*previewContainer\s*\};?\n?/g,
    "",
  );
  cleaned = cleaned.replace(
    /const\s+dummyRef\s*=\s*\{\s*current:\s*previewContainer\s*\};?\n?/g,
    "",
  );

  cleaned = cleaned.replace(
    /scrollContainerRef\s*=\s*\{\s*(?:scrollContainerRef|dummyRef)[\s\S]*?as\s*unknown\s*as\s*React\.RefObject<[^>]+>\s*\}/g,
    "",
  );
  cleaned = cleaned.replace(
    /containerRef\s*=\s*\{\s*(?:scrollContainerRef|dummyRef)[\s\S]*?as\s*unknown\s*as\s*React\.RefObject<[^>]+>\s*\}/g,
    "",
  );

  cleaned = cleaned.replace(
    /scrollContainerRef\s*=\s*\{\s*(?:scrollContainerRef|dummyRef)\s*\}/g,
    "",
  );
  cleaned = cleaned.replace(
    /containerRef\s*=\s*\{\s*(?:scrollContainerRef|dummyRef)\s*\}/g,
    "",
  );

  const lines = cleaned.split("\n");
  const filteredLines = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd();
    if (line === "") {
      if (
        filteredLines.length > 0 &&
        filteredLines[filteredLines.length - 1] !== ""
      ) {
        filteredLines.push("");
      }
    } else {
      filteredLines.push(line);
    }
  }

  const resultLines = [];
  for (let i = 0; i < filteredLines.length; i++) {
    const line = filteredLines[i];
    if (line === "" && i > 0 && filteredLines[i - 1].endsWith("{")) {
      continue;
    }
    resultLines.push(line);
  }

  return resultLines.join("\n");
}

function hydrateComponent(component: Component): Component {
  const fileName = getComponentFileName(component.name);
  const code = uiComponentSources[`/components/ui/${fileName}`] ?? "";

  const previewFile = getPreviewFileName(component.previewFile, component.name);
  const usageCode =
    component.usageCode ||
    previewComponentSources[`/components/site/previews/${previewFile}`] ||
    "";

  return {
    ...component,
    code,
    usageCode: cleanUsageCode(usageCode),
  };
}

export function getRegistryComponent(slug: string): Component | null {
  const component = rawComponents.find((c) => c.slug === slug);
  if (!component) return null;
  return hydrateComponent(component);
}

export function getRegistryComponents(): Component[] {
  return rawComponents.map(hydrateComponent);
}
