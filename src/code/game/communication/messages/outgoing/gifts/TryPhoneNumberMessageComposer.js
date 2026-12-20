var TryPhoneNumberMessageComposer = class {
  static {
    __name(this, "TryPhoneNumberMessageComposer");
  }
  static NO_ISSUE_ID = -1;
  _array = [];
  constructor(countryCode, phoneNumber) {
    this._array.push(countryCode);
    this._array.push(phoneNumber);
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
