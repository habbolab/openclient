var ChangeMottoMessageComposer = class {
  static {
    __name(this, "ChangeMottoMessageComposer");
  }
  constructor(e) {
    this._motto = e;
  }
  getMessageArray() {
    return [this._motto];
  }
  dispose() {}
};
