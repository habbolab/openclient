var LetUserInMessageComposer = class {
  static {
    __name(this, "LetUserInMessageComposer");
  }
  _message;
  constructor(userName, canEnter) {
    this._message = [userName, canEnter];
  }
  getMessageArray() {
    return this._message ?? [];
  }
  dispose() {
    this._message = null;
  }
};
