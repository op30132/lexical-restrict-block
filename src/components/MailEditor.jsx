import { useCallback, useState } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import LexicalErrorBoundary from '@lexical/react/LexicalErrorBoundary';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $generateHtmlFromNodes } from '@lexical/html';
import { LockedDecoratorNode } from '../nodes/LockedDecoratorNode';
import { LockPlugin } from '../plugins/LockPlugin';
import { ImportHTMLPlugin } from '../plugins/ImportHTMLPlugin';

// 範例 mail template：data-locked 區域不可編輯，其餘可編輯
const MAIL_TEMPLATE = `
<div data-locked="true">
  <p style="text-align:center; background:#1a73e8; color:white; padding:20px; margin:0; font-size:22px; font-weight:bold;">
    🏢 ACME Corporation
  </p>
</div>

<div data-locked="true">
  <p style="background:#f8f9fa; padding:12px 20px; margin:0; color:#5f6368; font-size:13px; border-bottom:1px solid #e0e0e0;">
    親愛的 <strong>{{姓名}}</strong>，您好！
  </p>
</div>

<p style="padding:0 20px;">感謝您近期對我們服務的支持。</p>
<p style="padding:0 20px;">以下是您的專屬內容，請在此處填寫您想傳達的訊息：</p>
<p style="padding:0 20px; min-height:60px;"></p>

<div data-locked="true">
  <p style="padding:0 20px; color:#555;">如有任何問題，請聯繫我們的客服團隊。</p>
  <p style="padding:0 20px; color:#555;">客服信箱：support@acme.com</p>
</div>

<div data-locked="true">
  <p style="text-align:center; background:#f1f3f4; color:#9aa0a6; padding:16px; margin:0; font-size:12px; border-top:1px solid #e0e0e0;">
    © 2024 ACME Corporation. 保留所有權利。
    台北市信義區松仁路100號｜Tel: (02) 1234-5678
  </p>
</div>
`;

const EDITOR_CONFIG = {
  namespace: 'MailEditor',
  nodes: [LockedDecoratorNode],
  onError: (error) => {
    console.error('Lexical error:', error);
  },
};

function ExportPlugin({ onExport }) {
  const [editor] = useLexicalComposerContext();

  const handleExport = useCallback(() => {
    editor.getEditorState().read(() => {
      const html = $generateHtmlFromNodes(editor, null);
      onExport(html);
    });
  }, [editor, onExport]);

  return (
    <button className="export-btn" onClick={handleExport}>
      匯出 HTML
    </button>
  );
}

export function MailEditor() {
  const [exportedHtml, setExportedHtml] = useState('');

  return (
    <div className="mail-editor-wrapper">
      <div className="editor-header">
        <h2>Mail Template 編輯器</h2>
        <div className="legend">
          <span className="legend-locked">鎖定區域（灰底）：不可編輯</span>
          <span className="legend-editable">可編輯區域（白底）：可自由輸入</span>
        </div>
      </div>

      <LexicalComposer initialConfig={EDITOR_CONFIG}>
        <div className="editor-container">
          <RichTextPlugin
            contentEditable={<ContentEditable className="editor-content" />}
            placeholder={null}
            ErrorBoundary={LexicalErrorBoundary}
          />
          <HistoryPlugin />
          <LockPlugin />
          <ImportHTMLPlugin html={MAIL_TEMPLATE} />
          <ExportPlugin onExport={setExportedHtml} />
        </div>
      </LexicalComposer>

      {exportedHtml && (
        <div className="export-panel">
          <h3>匯出的 HTML</h3>
          <pre className="export-code">{exportedHtml}</pre>
        </div>
      )}
    </div>
  );
}
