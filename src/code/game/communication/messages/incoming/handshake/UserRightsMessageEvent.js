var UserRightsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserRightsMessageEvent");
  }
  constructor(e) {
    super(e, UserRightsMessageParser);
  }
  get clubLevel() {
    return this._parser.clubLevel;
  }
  get securityLevel() {
    return this._parser.securityLevel;
  }
  get isAmbassador() {
    return this._parser.isAmbassador;
  }
};
