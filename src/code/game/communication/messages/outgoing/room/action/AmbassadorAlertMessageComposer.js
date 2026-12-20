var AmbassadorAlertMessageComposer = class {
  static {
    __name(this, "AmbassadorAlertMessageComposer");
  }
  constructor(userId) {
    this._userId = userId;
  }
  getMessageArray() {
    return [this._userId];
  }
  dispose() {}
};
