var ItemListIterator = class extends FlashProxy {
  static {
    __name(this, "ItemListIterator");
  }
  _iteratedWindow;
  constructor(iteratedWindow) {
    super();
    this._iteratedWindow = iteratedWindow;
  }
  get length() {
    return this._iteratedWindow.numListItems;
  }
  indexOf(listItem) {
    return this._iteratedWindow.getListItemIndex(listItem);
  }
  getProperty(index) {
    return this._iteratedWindow.getListItemAt(Number(index));
  }
  setProperty(index, value) {
    let listItem = value;
    let listItemIndex = this._iteratedWindow.getListItemIndex(listItem);
    if (listItemIndex !== index) {
      if (listItemIndex > -1) {
        this._iteratedWindow.removeListItem(listItem);
      }
      this._iteratedWindow.addListItemAt(listItem, Number(index));
    }
  }
  nextNameIndex(index) {
    return index < this._iteratedWindow.numListItems ? index + 1 : 0;
  }
  nextValue(index) {
    return this._iteratedWindow.getListItemAt(Number(index) - 1);
  }
};
