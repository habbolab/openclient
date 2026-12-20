var DropListIterator = class extends FlashProxy {
  static {
    __name(this, "DropListIterator");
  }
  _iteratedWindow;
  constructor(iteratedWindow) {
    super();
    this._iteratedWindow = iteratedWindow;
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
    let menuItemIndex = this._iteratedWindow.getMenuItemIndex(r);
    if (menuItemIndex !== e) {
      if (menuItemIndex > -1) {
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
