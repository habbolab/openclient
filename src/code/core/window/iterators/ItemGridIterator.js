var ItemGridIterator = class extends FlashProxy {
  static {
    __name(this, "ItemGridIterator");
  }
  _iteratedWindow;
  constructor(iteratedWindow) {
    super();
    this._iteratedWindow = iteratedWindow;
  }
  get length() {
    return this._iteratedWindow.numGridItems;
  }
  indexOf(gridItem) {
    return this._iteratedWindow.getGridItemIndex(gridItem);
  }
  getProperty(index) {
    return this._iteratedWindow.getGridItemAt(Number(index));
  }
  setProperty(index, value) {
    let gridItem = value;
    let gridItemIndex = this._iteratedWindow.getGridItemIndex(gridItem);
    if (gridItemIndex !== index) {
      if (gridItemIndex > -1) {
        this._iteratedWindow.removeGridItem(gridItem);
      }
      this._iteratedWindow.addGridItemAt(gridItem, Number(index));
    }
  }
  nextNameIndex(index) {
    return index < this._iteratedWindow.numGridItems ? index + 1 : 0;
  }
  nextValue(index) {
    return this._iteratedWindow.getGridItemAt(Number(index) - 1);
  }
};
