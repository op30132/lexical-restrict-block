import { useEffect } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  COMMAND_PRIORITY_CRITICAL,
  KEY_BACKSPACE_COMMAND,
  KEY_DELETE_COMMAND,
  CUT_COMMAND,
  $getSelection,
  $isRangeSelection,
  $isNodeSelection,
} from 'lexical';
import { $isLockedDecoratorNode } from '../nodes/LockedDecoratorNode';

function selectionTouchesLocked() {
  const selection = $getSelection();

  // 整個節點被選中（點選 decorator 後按 delete）
  if ($isNodeSelection(selection)) {
    for (const node of selection.getNodes()) {
      if ($isLockedDecoratorNode(node)) return true;
    }
    return false;
  }

  if (!$isRangeSelection(selection)) return false;

  // 游標在段落開頭，往前 backspace 可能觸及鎖定節點
  const anchor = selection.anchor;
  const anchorNode = anchor.getNode();
  const topBlock = anchorNode.getTopLevelElement?.();

  if (topBlock) {
    const prevSibling = topBlock.getPreviousSibling?.();
    const nextSibling = topBlock.getNextSibling?.();

    // backspace 在段落開頭：前一個是鎖定節點
    if ($isLockedDecoratorNode(prevSibling)) {
      if (anchor.type === 'element' && anchor.offset === 0) return true;
      if (anchor.type === 'text' && anchor.offset === 0) return true;
    }

    // delete 在段落結尾：後一個是鎖定節點
    if ($isLockedDecoratorNode(nextSibling)) {
      const node = selection.focus.getNode();
      const len = node.getTextContentSize?.() ?? 0;
      if (selection.focus.offset === len) return true;
    }
  }

  return false;
}

export function LockPlugin() {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    const unregisters = [
      KEY_BACKSPACE_COMMAND,
      KEY_DELETE_COMMAND,
      CUT_COMMAND,
    ].map((command) =>
      editor.registerCommand(
        command,
        () => {
          let blocked = false;
          editor.getEditorState().read(() => {
            blocked = selectionTouchesLocked();
          });
          return blocked;
        },
        COMMAND_PRIORITY_CRITICAL,
      ),
    );

    return () => unregisters.forEach((fn) => fn());
  }, [editor]);

  return null;
}
