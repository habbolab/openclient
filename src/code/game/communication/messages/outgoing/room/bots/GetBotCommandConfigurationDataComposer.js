var GetBotCommandConfigurationDataComposer = class {
  static {
    __name(this, "GetBotCommandConfigurationDataComposer");
  }
  constructor(e, t) {
    this._botId = e;
    this._skillType = t;
  }
  getMessageArray() {
    return [this._botId, this._skillType];
  }
  dispose() {}
};
