import { useEffect } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $generateNodesFromDOM } from '@lexical/html';
import { $getRoot, $createParagraphNode, $createTextNode } from 'lexical';
import {
  $createLockedDecoratorNode,
  $isLockedDecoratorNode,
} from '../nodes/LockedDecoratorNode';

export function ImportHTMLPlugin({ html }) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    if (!html) return;

    editor.update(() => {
      const parser = new DOMParser();
      const dom = parser.parseFromString(html, 'text/html');
      const root = $getRoot();
      root.clear();

      for (const child of Array.from(dom.body.children)) {
        const isLocked = child.getAttribute('data-locked') === 'true';

        if (isLocked) {
          // 保留原始 innerHTML（含 inline style），由 DecoratorNode 渲染；trim 去除多餘空白
          root.append($createLockedDecoratorNode(child.innerHTML.trim()));
        } else {
          // $generateNodesFromDOM 需要有 .body 的 Document，用 createHTMLDocument 包裝
          const tempDoc = document.implementation.createHTMLDocument('');
          tempDoc.body.appendChild(child.cloneNode(true));
          const nodes = $generateNodesFromDOM(editor, tempDoc);
          nodes.forEach((n) => root.append(n));
        }
      }

      // 確保末尾有可輸入的段落
      const last = root.getLastChild();
      if (!last || $isLockedDecoratorNode(last)) {
        const p = $createParagraphNode();
        p.append($createTextNode(''));
        root.append(p);
      }
    });
  }, [editor, html]);

  return null;
}
