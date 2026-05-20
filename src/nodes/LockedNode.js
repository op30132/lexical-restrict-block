import { ElementNode } from 'lexical';

export class LockedNode extends ElementNode {
  static getType() {
    return 'locked';
  }

  static clone(node) {
    return new LockedNode(node.__key);
  }

  createDOM() {
    const el = document.createElement('div');
    el.setAttribute('data-locked', 'true');
    el.className = 'locked-block';
    return el;
  }

  updateDOM() {
    return false;
  }

  // 禁止在節點首尾插入文字
  canInsertText() {
    return false;
  }

  canBeEmpty() {
    return false;
  }

  // 不允許在此節點之前插入其他節點
  canInsertBefore() {
    return false;
  }

  canInsertAfter() {
    return false;
  }

  static importJSON() {
    return $createLockedNode();
  }

  exportJSON() {
    return { ...super.exportJSON(), type: 'locked', version: 1 };
  }
}

export function $createLockedNode() {
  return new LockedNode();
}

export function $isLockedNode(node) {
  return node instanceof LockedNode;
}
