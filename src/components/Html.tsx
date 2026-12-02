import type { ElementType } from "react";

/**
 * Renders HTML written in /content (lesson text uses <code>, <b>, lists and so on).
 * Content is authored in this repo and checked at build time, never user input.
 */
export function Html({ html, as: Tag = "div", className }: { html: string; as?: ElementType; className?: string }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
