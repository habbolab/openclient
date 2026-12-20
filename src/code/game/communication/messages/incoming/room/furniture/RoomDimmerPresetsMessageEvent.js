var RoomDimmerPresetsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomDimmerPresetsMessageEvent");
  }
  constructor(callback) {
    super(callback, RoomDimmerPresetsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
