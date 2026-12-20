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
  indexOf(menuItem) {
    return this._iteratedWindow.getMenuItemIndex(menuItem);
  }
  getProperty(index) {
    return this._iteratedWindow.getMenuItemAt(Number(index));
  }
  setProperty(index, value) {
    let menuItem = value;
    let menuItemIndex = this._iteratedWindow.getMenuItemIndex(menuItem);
    if (menuItemIndex !== index) {
      if (menuItemIndex > -1) {
        this._iteratedWindow.removeMenuItem(menuItem);
      }
      this._iteratedWindow.addMenuItemAt(menuItem, Number(index));
    }
  }
  nextNameIndex(index) {
    return index < this._iteratedWindow.numMenuItems ? index + 1 : 0;
  }
  nextValue(index) {
    return this._iteratedWindow.getMenuItemAt(Number(index) - 1);
  }
};
