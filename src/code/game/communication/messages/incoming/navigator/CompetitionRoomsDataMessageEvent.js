var CompetitionRoomsDataMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CompetitionRoomsDataMessageEvent");
  }
  constructor(e) {
    super(e, CompetitionRoomsDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
