var PopularRoomTagsResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PopularRoomTagsResultEvent");
  }
  constructor(callback) {
    super(callback, PopularRoomTagsResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
