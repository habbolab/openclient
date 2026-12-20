var BotCommandConfigurationParser = class {
  static {
    __name(this, "BotCommandConfigurationParser");
  }
  _botId = -1;
  _commandId = -1;
  _data = "";
  get botId() {
    return this._botId;
  }
  get commandId() {
    return this._commandId;
  }
  get data() {
    return this._data;
  }
  flush() {
    this._botId = -1;
    this._commandId = -1;
    this._data = "";
    return true;
  }
  parse(wrapper) {
    this._botId = wrapper.readInteger();
    this._commandId = wrapper.readInteger();
    this._data = wrapper.readString();
    return true;
  }
};
