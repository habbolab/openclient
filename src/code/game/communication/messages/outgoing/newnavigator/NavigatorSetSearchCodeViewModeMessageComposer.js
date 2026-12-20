var NavigatorSetSearchCodeViewModeMessageComposer = class {
  static {
    __name(this, "NavigatorSetSearchCodeViewModeMessageComposer");
  }
  _messageArray = [];
  constructor(searchCode, viewMode) {
    this._messageArray = [searchCode, viewMode];
  }
  getMessageArray() {
    return this._messageArray ?? [];
  }
  dispose() {
    this._messageArray = null;
  }
};
