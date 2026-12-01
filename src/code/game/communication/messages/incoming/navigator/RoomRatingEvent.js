var RoomRatingEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomRatingEvent");
  }
  constructor(e) {
    super(e, RoomRatingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
