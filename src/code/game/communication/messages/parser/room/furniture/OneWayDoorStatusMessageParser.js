var OneWayDoorStatusMessageParser = class {
  static {
    __name(this, "OneWayDoorStatusMessageParser");
  }
  _id = -1;
  _status = 0;
  get id() {
    return this._id;
  }
  get status() {
    return this._status;
  }
  flush() {
    this._id = -1;
    this._status = 0;
    return true;
  }
  parse(wrapper) {
    return wrapper ? ((this._id = wrapper.readInteger()), (this._status = wrapper.readInteger()), true) : false;
  }
};
