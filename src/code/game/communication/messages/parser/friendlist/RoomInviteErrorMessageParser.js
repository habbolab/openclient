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
  parse(wrapper) {
    this._errorCode = wrapper.readInteger();
    if (this._errorCode === 1) {
      let count = wrapper.readInteger();
      for (let i = 0; i < count; i++) this._failedRecipients.push(wrapper.readInteger());
    }
    return true;
  }
};
