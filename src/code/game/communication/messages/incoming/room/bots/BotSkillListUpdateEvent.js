var BotSkillListUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotSkillListUpdateEvent");
  }
  constructor(e) {
    super(e, BotSkillListUpdateParser);
  }
  getParser() {
    return this._parser;
  }
};
