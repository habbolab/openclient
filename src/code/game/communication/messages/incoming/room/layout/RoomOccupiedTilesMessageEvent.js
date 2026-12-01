var RoomOccupiedTilesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomOccupiedTilesMessageEvent");
  }
  constructor(e) {
    super(e, RoomOccupiedTilesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
