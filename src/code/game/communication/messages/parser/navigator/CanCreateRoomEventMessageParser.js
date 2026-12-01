var CanCreateRoomEventMessageParser = class {
  static {
    __name(this, "CanCreateRoomEventMessageParser");
  }
  _canCreateEvent = false;
  _errorCode = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._canCreateEvent = e.readBoolean();
    this._errorCode = e.readInteger();
    return true;
  }
  get canCreateEvent() {
    return this._canCreateEvent;
  }
  get errorCode() {
    return this._errorCode;
  }
};
