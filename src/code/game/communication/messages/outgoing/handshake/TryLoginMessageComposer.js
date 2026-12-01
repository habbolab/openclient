var TryLoginMessageComposer = class {
  static {
    __name(this, "TryLoginMessageComposer");
  }
  _username;
  _password;
  _userId;
  constructor(e, t, r) {
    this._username = e;
    this._password = t;
    this._userId = r;
  }
  dispose() {}
  getMessageArray() {
    return [];
  }
};
