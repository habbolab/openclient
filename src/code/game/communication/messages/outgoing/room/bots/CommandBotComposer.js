var CommandBotComposer = class {
  static {
    __name(this, "CommandBotComposer");
  }
  constructor(botId, skillType, commandData) {
    this._botId = botId;
    this._skillType = skillType;
    this._commandData = commandData;
  }
  getMessageArray() {
    return [this._botId, this._skillType, this._commandData];
  }
  dispose() {}
};
