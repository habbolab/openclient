var ChangeEmailComposer = class {
  static {
    __name(this, "ChangeEmailComposer");
  }
  _newEmail;
  constructor(e) {
    this._newEmail = e;
  }
  dispose() {}
  getMessageArray() {
    return [this._newEmail];
  }
};
