var NavigatorLiftedRoomsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorLiftedRoomsEvent");
  }
  constructor(e) {
    super(e, NavigatorLiftedRoomsParser);
  }
  getParser() {
    return this._parser;
  }
};
