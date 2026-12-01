var RoomVisitsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomVisitsEvent");
  }
  constructor(e) {
    super(e, RoomVisitsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
