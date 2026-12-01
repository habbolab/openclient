var VisitUserMessageComposer = class {
  static {
    __name(this, "VisitUserMessageComposer");
  }
  _username;
  constructor(e) {
    this._username = e;
  }
  dispose() {
    this._username = null;
  }
  getMessageArray() {
    return [this._username ?? ""];
  }
};
