var NavigatorRemoveCollapsedCategoryMessageComposer = class {
  static {
    __name(this, "NavigatorRemoveCollapsedCategoryMessageComposer");
  }
  _messageArray = [];
  constructor(categoryName) {
    this._messageArray.push(categoryName);
  }
  getMessageArray() {
    return this._messageArray ?? [];
  }
  dispose() {
    this._messageArray = null;
  }
};
