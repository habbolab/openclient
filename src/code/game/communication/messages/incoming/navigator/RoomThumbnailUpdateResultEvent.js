var RoomThumbnailUpdateResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomThumbnailUpdateResultEvent");
  }
  constructor(e) {
    super(e, RoomThumbnailUpdateResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
