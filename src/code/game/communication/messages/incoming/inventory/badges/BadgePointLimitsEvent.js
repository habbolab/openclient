var BadgePointLimitsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BadgePointLimitsEvent");
  }
  constructor(e) {
    super(e, BadgePointLimitsParser);
  }
  getParser() {
    return this._parser;
  }
};
