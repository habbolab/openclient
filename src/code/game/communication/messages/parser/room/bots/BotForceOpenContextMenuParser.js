var BotForceOpenContextMenuParser = class {
  static {
    __name(this, "BotForceOpenContextMenuParser");
  }
  _botId = -1;
  flush() {
    this._botId = -1;
    return true;
  }
  parse(wrapper) {
    this._botId = wrapper.readInteger();
    return true;
  }
  get botId() {
    return this._botId;
  }
};
