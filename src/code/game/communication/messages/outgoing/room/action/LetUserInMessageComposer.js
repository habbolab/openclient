var LetUserInMessageComposer = class {
  static {
    __name(this, "LetUserInMessageComposer");
  }
  _message;
  constructor(e, t) {
    this._message = [e, t];
  }
  getMessageArray() {
    return this._message ?? [];
  }
  dispose() {
    this._message = null;
  }
};
