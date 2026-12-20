var ContainerIterator = class extends FlashProxy {
  static {
    __name(this, "ContainerIterator");
  }
  _iteratedWindow;
  constructor(iteratedWindow) {
    super();
    this._iteratedWindow = iteratedWindow;
  }
  get length() {
    return this._iteratedWindow.numChildren;
  }
  indexOf(e) {
    return this._iteratedWindow.getChildIndex(e);
  }
  getProperty(e) {
    return this._iteratedWindow.getChildAt(Number(e));
  }
  setProperty(e, t) {
    let r = t;
    let childIndex = this._iteratedWindow.getChildIndex(r);
    if (childIndex !== e) {
      if (childIndex > -1) {
        this._iteratedWindow.removeChild(r);
      }
      this._iteratedWindow.addChildAt(r, Number(e));
    }
  }
  nextNameIndex(e) {
    return e < this._iteratedWindow.numChildren ? e + 1 : 0;
  }
  nextValue(e) {
    return this._iteratedWindow.getChildAt(Number(e) - 1);
  }
};
