var CommandBotComposer = class {
  static {
    __name(this, "CommandBotComposer");
  }
  constructor(e, t, r) {
    this._botId = e;
    this._skillType = t;
    this._commandData = r;
  }
  getMessageArray() {
    return [this._botId, this._skillType, this._commandData];
  }
  dispose() {}
};
