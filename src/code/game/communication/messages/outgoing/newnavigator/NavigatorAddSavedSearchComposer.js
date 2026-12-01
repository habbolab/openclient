var NavigatorAddSavedSearchComposer = class {
  static {
    __name(this, "NavigatorAddSavedSearchComposer");
  }
  _messageArray = [];
  constructor(e, t) {
    this._messageArray.push(e);
    this._messageArray.push(t);
  }
  getMessageArray() {
    return this._messageArray ?? [];
  }
  dispose() {
    this._messageArray = null;
  }
};
