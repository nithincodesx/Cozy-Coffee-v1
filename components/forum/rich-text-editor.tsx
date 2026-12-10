"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import type { JSONContent } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { Bold, Italic, List, ListOrdered, Quote, Code } from "lucide-react";

type EditorCommand = "bold" | "italic" | "bulletList" | "orderedList" | "blockquote" | "codeBlock";

const tools: Array<{ command: EditorCommand; label: string; icon: React.ReactNode }> = [
  { command: "bold", label: "Bold", icon: <Bold className="h-4 w-4" /> },
  { command: "italic", label: "Italic", icon: <Italic className="h-4 w-4" /> },
  { command: "bulletList", label: "Bulleted list", icon: <List className="h-4 w-4" /> },
  { command: "orderedList", label: "Numbered list", icon: <ListOrdered className="h-4 w-4" /> },
  { command: "blockquote", label: "Quote", icon: <Quote className="h-4 w-4" /> },
  { command: "codeBlock", label: "Code block", icon: <Code className="h-4 w-4" /> },
];

export function RichTextEditor({ label, onChange }: { label: string; onChange: (value: JSONContent) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false, autolink: true, protocols: ["http", "https"] }),
    ],
    content: { type: "doc", content: [{ type: "paragraph" }] },
    editorProps: {
      attributes: {
        "aria-label": label,
        class: "min-h-28 px-3 py-2.5 text-sm leading-6 text-espresso outline-none",
      },
    },
    onUpdate: ({ editor: nextEditor }) => onChange(nextEditor.getJSON()),
  });

  if (!editor) return <div className="min-h-40 rounded-lg border border-cream bg-white" aria-busy="true" />;

  return (
    <div className="overflow-hidden rounded-lg border border-cream bg-white focus-within:border-crema">
      <div className="flex flex-wrap gap-1 border-b border-cream p-1.5" role="toolbar" aria-label="Text formatting">
        {tools.map((tool) => {
          const active = editor.isActive(tool.command);
          return (
            <button key={tool.command} type="button" aria-label={tool.label} aria-pressed={active} onClick={() => {
              const chain = editor.chain().focus();
              if (tool.command === "bold") chain.toggleBold().run();
              else if (tool.command === "italic") chain.toggleItalic().run();
              else if (tool.command === "bulletList") chain.toggleBulletList().run();
              else if (tool.command === "orderedList") chain.toggleOrderedList().run();
              else if (tool.command === "blockquote") chain.toggleBlockquote().run();
              else chain.toggleCodeBlock().run();
            }} className={`grid h-8 w-8 place-items-center rounded-md ${active ? "bg-cream text-espresso" : "text-muted hover:bg-cream"}`}>
              {tool.icon}
            </button>
          );
        })}
      </div>
      <div className="relative">
        <EditorContent editor={editor} />
        {editor.isEmpty ? <span aria-hidden="true" className="pointer-events-none absolute left-3 top-2.5 text-sm text-muted">{label}</span> : null}
      </div>
    </div>
  );
}
