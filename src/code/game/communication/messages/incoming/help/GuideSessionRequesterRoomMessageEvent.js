var GuideSessionRequesterRoomMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionRequesterRoomMessageEvent");
  }
  constructor(e) {
    super(e, GuideSessionRequesterRoomMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
