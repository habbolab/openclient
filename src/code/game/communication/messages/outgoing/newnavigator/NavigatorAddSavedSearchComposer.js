var NavigatorAddSavedSearchComposer = class {
  static {
    __name(this, "NavigatorAddSavedSearchComposer");
  }
  _messageArray = [];
  constructor(searchCode, filter) {
    this._messageArray.push(searchCode);
    this._messageArray.push(filter);
  }
  getMessageArray() {
    return this._messageArray ?? [];
  }
  dispose() {
    this._messageArray = null;
  }
};
