var AssignRightsMessageComposer = class {
  static {
    __name(this, "AssignRightsMessageComposer");
  }
  constructor(userId) {
    this._userId = userId;
  }
  getMessageArray() {
    return [this._userId];
  }
  dispose() {}
};
