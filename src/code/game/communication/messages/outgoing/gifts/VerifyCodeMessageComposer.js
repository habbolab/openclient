var VerifyCodeMessageComposer = class {
  static {
    __name(this, "VerifyCodeMessageComposer");
  }
  static NO_ISSUE_ID = -1;
  _array = [];
  constructor(verificationCode) {
    this._array.push(verificationCode);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};
