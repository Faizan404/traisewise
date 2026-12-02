import { highlight } from "@/lib/highlight";
import { CopyButton } from "./CopyButton";

interface CodeBlockProps {
  code: string;
  lang?: string;
  title?: string;
  out?: string;
}

/** Highlighted code with a copy button. Highlighting runs on the server where possible. */
export function CodeBlock({ code, lang = "python", title, out }: CodeBlockProps) {
  const clean = code.replace(/^\n/, "").replace(/\s+$/, "");
  return (
    <div className="code">
      <div className="code-head">
        <span>{title ?? (lang === "python" ? "Python" : lang)}</span>
        <CopyButton text={clean} />
      </div>
      <pre>
        <code dangerouslySetInnerHTML={{ __html: highlight(clean, lang) }} />
      </pre>
      {out && <div className="code-out">{out}</div>}
    </div>
  );
}
