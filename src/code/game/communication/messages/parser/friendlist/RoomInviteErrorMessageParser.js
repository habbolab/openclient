var RoomInviteErrorMessageParser = class {
  static {
    __name(this, "RoomInviteErrorMessageParser");
  }
  _errorCode = 0;
  _failedRecipients = [];
  get errorCode() {
    return this._errorCode;
  }
  get failedRecipients() {
    return this._failedRecipients;
  }
  flush() {
    this._failedRecipients = [];
    return true;
  }
  parse(e) {
    this._errorCode = e.readInteger();
    if (this._errorCode === 1) {
      let t = e.readInteger();
      for (let r = 0; r < t; r++) this._failedRecipients.push(e.readInteger());
    }
    return true;
  }
};
