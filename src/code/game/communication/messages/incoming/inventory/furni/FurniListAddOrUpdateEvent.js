var FurniListAddOrUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniListAddOrUpdateEvent");
  }
  constructor(e) {
    super(e, FurniListAddOrUpdateParser);
  }
  getParser() {
    return this._parser;
  }
};
