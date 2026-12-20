var SelectorIterator = class extends FlashProxy {
  static {
    __name(this, "SelectorIterator");
  }
  _iteratedWindow;
  constructor(iteratedWindow) {
    super();
    this._iteratedWindow = iteratedWindow;
  }
  get length() {
    return this._iteratedWindow.numSelectables;
  }
  indexOf(e) {
    return this._iteratedWindow.getSelectableIndex(e);
  }
  getProperty(e) {
    return this._iteratedWindow.getChildAt(Number(e));
  }
  setProperty(e, t) {
    let r = t;
    if (r) {
      let selectableIndex = this._iteratedWindow.getSelectableIndex(r);
      if (selectableIndex === e) return;
      if (selectableIndex > -1) {
        this._iteratedWindow.removeSelectable(r);
      }
      this._iteratedWindow.addSelectableAt(r, Number(e));
      return;
    }
    let a = t;
    let iteratedWindow = this._iteratedWindow;
    let childIndex = iteratedWindow.getChildIndex(a);
    if (childIndex !== e) {
      if (childIndex > -1) {
        iteratedWindow.removeChild(a);
      }
      iteratedWindow.addChildAt(a, Number(e));
    }
  }
  nextNameIndex(e) {
    return e < this._iteratedWindow.numSelectables ? e + 1 : 0;
  }
  nextValue(e) {
    return this._iteratedWindow.getSelectableAt(Number(e) - 1);
  }
};
