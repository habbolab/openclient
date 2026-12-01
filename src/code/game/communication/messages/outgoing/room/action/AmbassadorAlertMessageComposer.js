var AmbassadorAlertMessageComposer = class {
  static {
    __name(this, "AmbassadorAlertMessageComposer");
  }
  constructor(e) {
    this._userId = e;
  }
  getMessageArray() {
    return [this._userId];
  }
  dispose() {}
};
