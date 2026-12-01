var ResetPhoneNumberStateMessageComposer = class {
  static {
    __name(this, "ResetPhoneNumberStateMessageComposer");
  }
  _array = [];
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
