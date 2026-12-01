var BuildersClubFurniCountMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BuildersClubFurniCountMessageEvent");
  }
  constructor(e) {
    super(e, BuildersClubFurniCountMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
