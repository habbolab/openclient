var CfhSanctionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CfhSanctionMessageEvent");
  }
  constructor(e) {
    super(e, CfhSanctionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
