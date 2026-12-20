var FurniListAddOrUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniListAddOrUpdateEvent");
  }
  constructor(callback) {
    super(callback, FurniListAddOrUpdateParser);
  }
  getParser() {
    return this._parser;
  }
};
