var TalentLevelUpMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TalentLevelUpMessageEvent");
  }
  constructor(e) {
    super(e, TalentLevelUpMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
