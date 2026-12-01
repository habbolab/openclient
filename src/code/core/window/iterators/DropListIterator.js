var DropListIterator = class extends FlashProxy {
  static {
    __name(this, "DropListIterator");
  }
  _iteratedWindow;
  constructor(e) {
    super();
    this._iteratedWindow = e;
  }
  get length() {
    return this._iteratedWindow.numMenuItems;
  }
  indexOf(e) {
    return this._iteratedWindow.getMenuItemIndex(e);
  }
  getProperty(e) {
    return this._iteratedWindow.getMenuItemAt(Number(e));
  }
  setProperty(e, t) {
    let r = t;
    let a = this._iteratedWindow.getMenuItemIndex(r);
    if (a !== e) {
      if (a > -1) {
        this._iteratedWindow.removeMenuItem(r);
      }
      this._iteratedWindow.addMenuItemAt(r, Number(e));
    }
  }
  nextNameIndex(e) {
    return e < this._iteratedWindow.numMenuItems ? e + 1 : 0;
  }
  nextValue(e) {
    return this._iteratedWindow.getMenuItemAt(Number(e) - 1);
  }
};
