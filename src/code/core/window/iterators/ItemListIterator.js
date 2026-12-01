var ItemListIterator = class extends FlashProxy {
  static {
    __name(this, "ItemListIterator");
  }
  _iteratedWindow;
  constructor(e) {
    super();
    this._iteratedWindow = e;
  }
  get length() {
    return this._iteratedWindow.numListItems;
  }
  indexOf(e) {
    return this._iteratedWindow.getListItemIndex(e);
  }
  getProperty(e) {
    return this._iteratedWindow.getListItemAt(Number(e));
  }
  setProperty(e, t) {
    let r = t;
    let a = this._iteratedWindow.getListItemIndex(r);
    if (a !== e) {
      if (a > -1) {
        this._iteratedWindow.removeListItem(r);
      }
      this._iteratedWindow.addListItemAt(r, Number(e));
    }
  }
  nextNameIndex(e) {
    return e < this._iteratedWindow.numListItems ? e + 1 : 0;
  }
  nextValue(e) {
    return this._iteratedWindow.getListItemAt(Number(e) - 1);
  }
};
