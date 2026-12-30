"use client";

import { useEffect, useState } from "react";
import {
  $isListNode,
  INSERT_UNORDERED_LIST_COMMAND,
  ListItemNode,
  ListNode,
  REMOVE_LIST_COMMAND,
} from "@lexical/list";
import {
  LexicalComposer,
  type InitialConfigType,
} from "@lexical/react/LexicalComposer";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { $getSelection, $isRangeSelection, FORMAT_TEXT_COMMAND } from "lexical";
import { Bold, List } from "lucide-react";
import { Button } from "@/components/ui/button";

// The toolbar only has bold and lists. The rest can arrive by pasting.
const CONFIG: InitialConfigType = {
  namespace: "Editor",
  nodes: [HeadingNode, QuoteNode, ListNode, ListItemNode],
  onError: (error) => console.error(error),
  theme: {
    ltr: "text-left",
    rtl: "text-right",
    heading: {
      h1: "scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl",
      h2: "scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0",
      h3: "scroll-m-20 text-2xl font-semibold tracking-tight",
      h4: "scroll-m-20 text-xl font-semibold tracking-tight",
      h5: "scroll-m-20 text-lg font-semibold tracking-tight",
      h6: "scroll-m-20 text-base font-semibold tracking-tight",
    },
    paragraph: "leading-7 [&:not(:first-child)]:mt-6",
    quote: "mt-6 border-l-2 pl-6 italic",
    list: {
      listitem: "mx-8",
      nested: { listitem: "list-none before:hidden after:hidden" },
      ol: "m-0 p-0 list-decimal [&>li]:mt-2",
      olDepth: [
        "list-outside !list-decimal",
        "list-outside !list-[upper-roman]",
        "list-outside !list-[lower-roman]",
        "list-outside !list-[upper-alpha]",
        "list-outside !list-[lower-alpha]",
      ],
      ul: "m-0 p-0 list-outside !list-disc [&>li]:mt-2",
    },
    text: {
      bold: "font-bold",
      italic: "italic",
      strikethrough: "line-through",
      subscript: "sub",
      superscript: "sup",
      underline: "underline",
      underlineStrikethrough: "[text-decoration:underline_line-through]",
    },
  },
};

const PLACEHOLDER = "Start typing...";

export function DescriptionEditor({
  initialJson,
  onChange,
}: {
  /** Only read when the editor mounts. */
  initialJson: string;
  onChange: (json: string) => void;
}) {
  return (
    <div className="bg-background focus-within:border-ring focus-within:ring-ring overflow-hidden rounded-lg border border-input focus-within:ring-1">
      <LexicalComposer initialConfig={{ ...CONFIG, editorState: initialJson }}>
        <div className="relative">
          <Toolbar />
          <div className="relative">
            <RichTextPlugin
              contentEditable={
                <ContentEditable
                  className="relative block min-h-28 overflow-auto px-3 py-2.5 focus:outline-none"
                  aria-placeholder={PLACEHOLDER}
                  placeholder={
                    <div className="text-muted-foreground pointer-events-none absolute top-0 left-0 overflow-hidden px-3 py-2.5 text-ellipsis select-none">
                      {PLACEHOLDER}
                    </div>
                  }
                />
              }
              ErrorBoundary={LexicalErrorBoundary}
            />
            <HistoryPlugin />
            <ListPlugin />
          </div>
        </div>
        <OnChangePlugin
          ignoreSelectionChange
          onChange={(state) => onChange(JSON.stringify(state))}
        />
      </LexicalComposer>
    </div>
  );
}

function Toolbar() {
  const [editor] = useLexicalComposerContext();
  const [isBold, setIsBold] = useState(false);
  const [isList, setIsList] = useState(false);

  useEffect(
    () =>
      editor.registerUpdateListener(({ editorState }) =>
        editorState.read(() => {
          const selection = $getSelection();
          if (!$isRangeSelection(selection)) return;
          setIsBold(selection.hasFormat("bold"));
          setIsList(
            $isListNode(selection.anchor.getNode().getTopLevelElement()),
          );
        }),
      ),
    [editor],
  );

  return (
    <div className="flex gap-1 border-b p-1.5">
      <Button
        type="button"
        size="sm"
        variant={isBold ? "secondary" : "ghost"}
        aria-pressed={isBold}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
      >
        <Bold aria-hidden />
        Bold
      </Button>
      <Button
        type="button"
        size="sm"
        variant={isList ? "secondary" : "ghost"}
        aria-pressed={isList}
        onClick={() =>
          editor.dispatchCommand(
            isList ? REMOVE_LIST_COMMAND : INSERT_UNORDERED_LIST_COMMAND,
            undefined,
          )
        }
      >
        <List aria-hidden />
        List
      </Button>
    </div>
  );
}
