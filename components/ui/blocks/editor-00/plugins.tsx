import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";

import { ContentEditable } from "@/components/ui/editor/editor-ui/content-editable";
import { Toolbar } from "./toolbar";

export function Plugins() {
  return (
    <div className="relative">
      <Toolbar />
      <div className="relative">
        <RichTextPlugin
          contentEditable={<ContentEditable placeholder="Start typing..." />}
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <ListPlugin />
      </div>
    </div>
  );
}
