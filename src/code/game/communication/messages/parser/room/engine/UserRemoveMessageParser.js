var UserRemoveMessageParser = class {
  static {
    __name(this, "UserRemoveMessageParser");
  }
  _id = 0;
  get id() {
    return this._id;
  }
  flush() {
    this._id = 0;
    return true;
  }
  parse(e) {
    return e ? ((this._id = Number.parseInt(e.readString(), 10)), true) : false;
  }
};
