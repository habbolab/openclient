var RoomDimmerPresetsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomDimmerPresetsMessageEvent");
  }
  constructor(e) {
    super(e, RoomDimmerPresetsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
