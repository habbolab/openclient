var PopularRoomTagsResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PopularRoomTagsResultEvent");
  }
  constructor(e) {
    super(e, PopularRoomTagsResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
