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
  parse(wrapper) {
    return wrapper ? ((this._id = Number.parseInt(wrapper.readString(), 10)), true) : false;
  }
};
