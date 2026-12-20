var BadgePointLimitsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BadgePointLimitsEvent");
  }
  constructor(callback) {
    super(callback, BadgePointLimitsParser);
  }
  getParser() {
    return this._parser;
  }
};
