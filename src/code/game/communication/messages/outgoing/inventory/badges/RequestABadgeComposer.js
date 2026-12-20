var RequestABadgeComposer = class {
  static {
    __name(this, "RequestABadgeComposer");
  }
  constructor(requestCode) {
    this._requestCode = requestCode;
  }
  getMessageArray() {
    return [this._requestCode];
  }
  dispose() {}
};
