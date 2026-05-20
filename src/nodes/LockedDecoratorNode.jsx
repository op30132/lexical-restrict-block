import { DecoratorNode } from 'lexical';

// 鎖定區域用 DecoratorNode，渲染原始 HTML 以保留所有 inline style
export class LockedDecoratorNode extends DecoratorNode {
  __html;

  constructor(html, key) {
    super(key);
    this.__html = html;
  }

  static getType() {
    return 'locked-decorator';
  }

  static clone(node) {
    return new LockedDecoratorNode(node.__html, node.__key);
  }

  createDOM() {
    const el = document.createElement('div');
    el.className = 'locked-block';
    el.setAttribute('data-locked', 'true');
    return el;
  }

  updateDOM() {
    return false;
  }

  isInline() {
    return false;
  }

  decorate() {
    return <LockedBlock html={this.__html} />;
  }

  static importJSON(serializedNode) {
    return new LockedDecoratorNode(serializedNode.html);
  }

  // 讓 $generateHtmlFromNodes 能正確輸出鎖定區域的原始 HTML
  exportDOM() {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('data-locked', 'true');
    wrapper.innerHTML = this.__html;
    return { element: wrapper };
  }

  exportJSON() {
    return {
      ...super.exportJSON(),
      type: 'locked-decorator',
      html: this.__html,
      version: 1,
    };
  }
}

function LockedBlock({ html }) {
  return (
    <div
      className="locked-html-content"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function $createLockedDecoratorNode(html) {
  return new LockedDecoratorNode(html);
}

export function $isLockedDecoratorNode(node) {
  return node instanceof LockedDecoratorNode;
}
