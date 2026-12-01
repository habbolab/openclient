var ModeratorActionResultMessageParser = class {
  static {
    __name(this, "ModeratorActionResultMessageParser");
  }
  _userId = 0;
  _success = false;
  get userId() {
    return this._userId;
  }
  get success() {
    return this._success;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._userId = e.readInteger();
    this._success = e.readBoolean();
    return true;
  }
};
