var NavigatorSetSearchCodeViewModeMessageComposer = class {
  static {
    __name(this, "NavigatorSetSearchCodeViewModeMessageComposer");
  }
  _messageArray = [];
  constructor(e, t) {
    this._messageArray = [e, t];
  }
  getMessageArray() {
    return this._messageArray ?? [];
  }
  dispose() {
    this._messageArray = null;
  }
};
