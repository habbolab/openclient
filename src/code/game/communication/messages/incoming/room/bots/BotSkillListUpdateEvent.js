var BotSkillListUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotSkillListUpdateEvent");
  }
  constructor(callback) {
    super(callback, BotSkillListUpdateParser);
  }
  getParser() {
    return this._parser;
  }
};
