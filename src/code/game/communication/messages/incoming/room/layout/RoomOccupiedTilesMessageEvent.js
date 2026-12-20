var RoomOccupiedTilesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomOccupiedTilesMessageEvent");
  }
  constructor(callback) {
    super(callback, RoomOccupiedTilesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
