var VisitUserMessageComposer = class {
  static {
    __name(this, "VisitUserMessageComposer");
  }
  _username;
  constructor(username) {
    this._username = username;
  }
  dispose() {
    this._username = null;
  }
  getMessageArray() {
    return [this._username ?? ""];
  }
};
