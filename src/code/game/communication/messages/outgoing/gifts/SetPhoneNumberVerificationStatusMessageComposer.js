var SetPhoneNumberVerificationStatusMessageComposer = class {
  static {
    __name(this, "SetPhoneNumberVerificationStatusMessageComposer");
  }
  static NO_ISSUE_ID = -1;
  _array = [];
  constructor(e) {
    this._array.push(e);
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
