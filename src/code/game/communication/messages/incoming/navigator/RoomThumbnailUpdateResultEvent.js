var RoomThumbnailUpdateResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomThumbnailUpdateResultEvent");
  }
  constructor(callback) {
    super(callback, RoomThumbnailUpdateResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
