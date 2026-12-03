"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold as BoldIcon, Code as CodeIcon, Italic as ItalicIcon } from "lucide-react";

import { unwrapInlineHtml, wrapInlineHtml } from "../lib/inline-html";
import { sanitizeEditorHtml } from "../lib/sanitize-html";

import { cn } from "@/lib/utils";

// Uniquement document, paragraphe, texte, gras, italique, code en ligne et historique.
const EXTENSIONS = [
  StarterKit.configure({
    blockquote: false,
    bulletList: false,
    codeBlock: false,
    hardBreak: false,
    heading: false,
    horizontalRule: false,
    listItem: false,
    orderedList: false,
    strike: false,
    underline: false,
    link: false,
  }),
];

interface InlineRichTextInputProps {
  id?: string;
  label: string;
  /** HTML en ligne (gras, italique, code) ou texte brut ancien. */
  value: string;
  /** Reçoit un HTML en ligne assaini ("" si vide). */
  onChange: (inlineHtml: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

/**
 * Champ monoligne à mise en forme limitée (gras, italique, code) pour les libellés de réponses. Pas de saut de
 * ligne (Entrée est ignorée). Le backend assainit à son tour (autorité).
 */
export function InlineRichTextInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  disabled,
}: InlineRichTextInputProps) {
  const editor = useEditor({
    extensions: EXTENSIONS,
    content: sanitizeEditorHtml(wrapInlineHtml(value)),
    editable: !disabled,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        role: "textbox",
        "aria-label": label,
        ...(placeholder ? { "data-placeholder": placeholder } : {}),
        class: "min-h-9 flex-1 px-3 py-2 text-sm focus-visible:outline-none",
      },
      handleKeyDown: (_view, event) => event.key === "Enter",
    },
    onUpdate: ({ editor: current }) => {
      onChange(
        unwrapInlineHtml(sanitizeEditorHtml(current.getHTML())).replace(/^<br\s*\/?>$/i, ""),
      );
    },
  });
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e?.isActive("bold") ?? false,
      italic: e?.isActive("italic") ?? false,
      code: e?.isActive("code") ?? false,
    }),
  });

  const buttons = [
    {
      key: "bold",
      label: "Gras",
      icon: BoldIcon,
      run: () => editor?.chain().focus().toggleBold().run(),
    },
    {
      key: "italic",
      label: "Italique",
      icon: ItalicIcon,
      run: () => editor?.chain().focus().toggleItalic().run(),
    },
    {
      key: "code",
      label: "Code",
      icon: CodeIcon,
      run: () => editor?.chain().focus().toggleCode().run(),
    },
  ] as const;

  return (
    <div
      className={cn(
        "border-border bg-surface focus-within:border-ring focus-within:ring-ring/30 flex min-w-0 flex-1 items-center rounded-lg border shadow-sm focus-within:ring-2",
        disabled && "opacity-60",
      )}
    >
      <EditorContent editor={editor} className="min-w-0 flex-1" />
      <div className="flex shrink-0 items-center pr-1">
        {buttons.map(({ key, label: buttonLabel, icon: Icon, run }) => (
          <button
            key={key}
            type="button"
            title={buttonLabel}
            aria-label={`${buttonLabel} (réponse)`}
            aria-pressed={state?.[key] ?? false}
            disabled={disabled}
            onClick={run}
            className={cn(
              "text-muted-foreground hover:bg-muted focus-visible:ring-ring inline-flex h-7 w-7 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2",
              state?.[key] && "bg-muted text-foreground",
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>
    </div>
  );
}
