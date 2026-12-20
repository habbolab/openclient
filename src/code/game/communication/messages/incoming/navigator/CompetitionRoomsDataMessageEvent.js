var CompetitionRoomsDataMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CompetitionRoomsDataMessageEvent");
  }
  constructor(callback) {
    super(callback, CompetitionRoomsDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
