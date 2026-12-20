var TryLoginMessageComposer = class {
  static {
    __name(this, "TryLoginMessageComposer");
  }
  _username;
  _password;
  _userId;
  constructor(username, password, userId) {
    this._username = username;
    this._password = password;
    this._userId = userId;
  }
  dispose() {}
  getMessageArray() {
    return [];
  }
};
