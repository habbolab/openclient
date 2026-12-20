var SetPhoneNumberVerificationStatusMessageComposer = class {
  static {
    __name(this, "SetPhoneNumberVerificationStatusMessageComposer");
  }
  static NO_ISSUE_ID = -1;
  _array = [];
  constructor(collectState) {
    this._array.push(collectState);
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
