var RequestABadgeComposer = class {
  static {
    __name(this, "RequestABadgeComposer");
  }
  constructor(e) {
    this._requestCode = e;
  }
  getMessageArray() {
    return [this._requestCode];
  }
  dispose() {}
};
