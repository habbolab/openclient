var NavigatorAddCollapsedCategoryMessageComposer = class {
  static {
    __name(this, "NavigatorAddCollapsedCategoryMessageComposer");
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
