var ChangeMottoMessageComposer = class {
  static {
    __name(this, "ChangeMottoMessageComposer");
  }
  constructor(motto) {
    this._motto = motto;
  }
  getMessageArray() {
    return [this._motto];
  }
  dispose() {}
};
