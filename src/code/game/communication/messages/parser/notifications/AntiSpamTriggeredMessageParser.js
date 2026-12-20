var AntiSpamTriggeredMessageParser = class {
  static {
    __name(this, "AntiSpamTriggeredMessageParser");
  }
  _triggeringMessageId = 0;
  flush() {
    this._triggeringMessageId = 0;
    return true;
  }
  parse(wrapper) {
    this._triggeringMessageId = wrapper.readInteger();
    return true;
  }
  get triggeringMessageId() {
    return this._triggeringMessageId;
  }
  get blockedMessageId() {
    return this._triggeringMessageId;
  }
};
