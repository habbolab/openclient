var NewNavigatorSearchComposer = class {
  static {
    __name(this, "NewNavigatorSearchComposer");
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
