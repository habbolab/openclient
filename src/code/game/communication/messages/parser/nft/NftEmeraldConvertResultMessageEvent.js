var NftEmeraldConvertResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftEmeraldConvertResultMessageEvent");
  }
  constructor(callback) {
    super(callback, NftEmeraldConvertResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
