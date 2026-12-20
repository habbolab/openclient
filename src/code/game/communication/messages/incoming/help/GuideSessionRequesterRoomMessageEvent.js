var GuideSessionRequesterRoomMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionRequesterRoomMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideSessionRequesterRoomMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
