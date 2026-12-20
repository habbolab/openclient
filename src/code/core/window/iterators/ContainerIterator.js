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
  indexOf(child) {
    return this._iteratedWindow.getChildIndex(child);
  }
  getProperty(index) {
    return this._iteratedWindow.getChildAt(Number(index));
  }
  setProperty(index, value) {
    let child = value;
    let childIndex = this._iteratedWindow.getChildIndex(child);
    if (childIndex !== index) {
      if (childIndex > -1) {
        this._iteratedWindow.removeChild(child);
      }
      this._iteratedWindow.addChildAt(child, Number(index));
    }
  }
  nextNameIndex(index) {
    return index < this._iteratedWindow.numChildren ? index + 1 : 0;
  }
  nextValue(index) {
    return this._iteratedWindow.getChildAt(Number(index) - 1);
  }
};
