var NavigatorLiftedRoomsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorLiftedRoomsEvent");
  }
  constructor(callback) {
    super(callback, NavigatorLiftedRoomsParser);
  }
  getParser() {
    return this._parser;
  }
};
