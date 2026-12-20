var BuildersClubFurniCountMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BuildersClubFurniCountMessageEvent");
  }
  constructor(callback) {
    super(callback, BuildersClubFurniCountMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
