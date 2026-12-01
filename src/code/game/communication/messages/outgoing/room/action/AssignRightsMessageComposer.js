var AssignRightsMessageComposer = class {
  static {
    __name(this, "AssignRightsMessageComposer");
  }
  constructor(e) {
    this._userId = e;
  }
  getMessageArray() {
    return [this._userId];
  }
  dispose() {}
};
