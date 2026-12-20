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
  indexOf(selectable) {
    return this._iteratedWindow.getSelectableIndex(selectable);
  }
  getProperty(index) {
    return this._iteratedWindow.getChildAt(Number(index));
  }
  setProperty(index, value) {
    let selectable = value;
    if (selectable) {
      let selectableIndex = this._iteratedWindow.getSelectableIndex(selectable);
      if (selectableIndex === index) return;
      if (selectableIndex > -1) {
        this._iteratedWindow.removeSelectable(selectable);
      }
      this._iteratedWindow.addSelectableAt(selectable, Number(index));
      return;
    }
    let child = value;
    let iteratedWindow = this._iteratedWindow;
    let childIndex = iteratedWindow.getChildIndex(child);
    if (childIndex !== index) {
      if (childIndex > -1) {
        iteratedWindow.removeChild(child);
      }
      iteratedWindow.addChildAt(child, Number(index));
    }
  }
  nextNameIndex(index) {
    return index < this._iteratedWindow.numSelectables ? index + 1 : 0;
  }
  nextValue(index) {
    return this._iteratedWindow.getSelectableAt(Number(index) - 1);
  }
};
