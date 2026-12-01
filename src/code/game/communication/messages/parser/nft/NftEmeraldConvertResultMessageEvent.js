var NftEmeraldConvertResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftEmeraldConvertResultMessageEvent");
  }
  constructor(e) {
    super(e, NftEmeraldConvertResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
