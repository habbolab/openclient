var NavigatorRemoveCollapsedCategoryMessageComposer = class {
  static {
    __name(this, "NavigatorRemoveCollapsedCategoryMessageComposer");
  }
  _messageArray = [];
  constructor(e) {
    this._messageArray.push(e);
  }
  getMessageArray() {
    return this._messageArray ?? [];
  }
  dispose() {
    this._messageArray = null;
  }
};
