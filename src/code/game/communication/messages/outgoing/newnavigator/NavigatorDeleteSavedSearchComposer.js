var NavigatorDeleteSavedSearchComposer = class {
  static {
    __name(this, "NavigatorDeleteSavedSearchComposer");
  }
  _messageArray = [];
  constructor(searchId) {
    this._messageArray.push(searchId);
  }
  getMessageArray() {
    return this._messageArray ?? [];
  }
  dispose() {
    this._messageArray = null;
  }
};
