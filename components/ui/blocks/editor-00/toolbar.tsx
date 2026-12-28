"use client";

import { useEffect, useState } from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $isListNode,
  INSERT_UNORDERED_LIST_COMMAND,
  REMOVE_LIST_COMMAND,
} from "@lexical/list";
import { $getSelection, $isRangeSelection, FORMAT_TEXT_COMMAND } from "lexical";
import { Bold, List } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Toolbar() {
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
