var ChangeEmailComposer = class {
  static {
    __name(this, "ChangeEmailComposer");
  }
  _newEmail;
  constructor(newEmail) {
    this._newEmail = newEmail;
  }
  dispose() {}
  getMessageArray() {
    return [this._newEmail];
  }
};
