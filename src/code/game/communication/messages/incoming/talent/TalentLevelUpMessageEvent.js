var TalentLevelUpMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TalentLevelUpMessageEvent");
  }
  constructor(callback) {
    super(callback, TalentLevelUpMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
