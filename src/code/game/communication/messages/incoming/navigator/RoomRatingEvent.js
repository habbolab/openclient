var RoomRatingEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomRatingEvent");
  }
  constructor(callback) {
    super(callback, RoomRatingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
