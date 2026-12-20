var NavigatorAddCollapsedCategoryMessageComposer = class {
  static {
    __name(this, "NavigatorAddCollapsedCategoryMessageComposer");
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
