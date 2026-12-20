var GetBotCommandConfigurationDataComposer = class {
  static {
    __name(this, "GetBotCommandConfigurationDataComposer");
  }
  constructor(botId, skillType) {
    this._botId = botId;
    this._skillType = skillType;
  }
  getMessageArray() {
    return [this._botId, this._skillType];
  }
  dispose() {}
};
