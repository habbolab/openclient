var RoomVisitsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomVisitsEvent");
  }
  constructor(callback) {
    super(callback, RoomVisitsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
