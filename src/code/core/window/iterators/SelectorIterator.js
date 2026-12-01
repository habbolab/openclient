var SelectorIterator = class extends FlashProxy {
  static {
    __name(this, "SelectorIterator");
  }
  _iteratedWindow;
  constructor(e) {
    super();
    this._iteratedWindow = e;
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
      let d = this._iteratedWindow.getSelectableIndex(r);
      if (d === e) return;
      if (d > -1) {
        this._iteratedWindow.removeSelectable(r);
      }
      this._iteratedWindow.addSelectableAt(r, Number(e));
      return;
    }
    let a = t;
    let s = this._iteratedWindow;
    let o = s.getChildIndex(a);
    if (o !== e) {
      if (o > -1) {
        s.removeChild(a);
      }
      s.addChildAt(a, Number(e));
    }
  }
  nextNameIndex(e) {
    return e < this._iteratedWindow.numSelectables ? e + 1 : 0;
  }
  nextValue(e) {
    return this._iteratedWindow.getSelectableAt(Number(e) - 1);
  }
};
