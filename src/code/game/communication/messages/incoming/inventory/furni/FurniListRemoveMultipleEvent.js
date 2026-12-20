var FurniListRemoveMultipleEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniListRemoveMultipleEvent");
  }
  constructor(callback) {
    super(callback, FurniListRemoveMultipleParser);
  }
  getParser() {
    return this._parser;
  }
};
