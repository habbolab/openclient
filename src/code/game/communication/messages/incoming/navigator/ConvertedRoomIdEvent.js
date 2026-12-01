var ConvertedRoomIdEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ConvertedRoomIdEvent");
  }
  constructor(e) {
    super(e, ConvertedRoomIdMessageParser);
  }
  get globalId() {
    return this._parser.globalId;
  }
  get convertedId() {
    return this._parser.convertedId;
  }
  getParser() {
    return this._parser;
  }
};
