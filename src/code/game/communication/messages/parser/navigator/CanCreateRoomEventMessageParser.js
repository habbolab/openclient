var CanCreateRoomEventMessageParser = class {
  static {
    __name(this, "CanCreateRoomEventMessageParser");
  }
  _canCreateEvent = false;
  _errorCode = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._canCreateEvent = wrapper.readBoolean();
    this._errorCode = wrapper.readInteger();
    return true;
  }
  get canCreateEvent() {
    return this._canCreateEvent;
  }
  get errorCode() {
    return this._errorCode;
  }
};
