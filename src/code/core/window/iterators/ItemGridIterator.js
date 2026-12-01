var ItemGridIterator = class extends FlashProxy {
  static {
    __name(this, "ItemGridIterator");
  }
  _iteratedWindow;
  constructor(e) {
    super();
    this._iteratedWindow = e;
  }
  get length() {
    return this._iteratedWindow.numGridItems;
  }
  indexOf(e) {
    return this._iteratedWindow.getGridItemIndex(e);
  }
  getProperty(e) {
    return this._iteratedWindow.getGridItemAt(Number(e));
  }
  setProperty(e, t) {
    let r = t;
    let a = this._iteratedWindow.getGridItemIndex(r);
    if (a !== e) {
      if (a > -1) {
        this._iteratedWindow.removeGridItem(r);
      }
      this._iteratedWindow.addGridItemAt(r, Number(e));
    }
  }
  nextNameIndex(e) {
    return e < this._iteratedWindow.numGridItems ? e + 1 : 0;
  }
  nextValue(e) {
    return this._iteratedWindow.getGridItemAt(Number(e) - 1);
  }
};
