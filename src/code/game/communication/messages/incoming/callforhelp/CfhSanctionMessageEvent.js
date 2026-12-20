var CfhSanctionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CfhSanctionMessageEvent");
  }
  constructor(callback) {
    super(callback, CfhSanctionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
