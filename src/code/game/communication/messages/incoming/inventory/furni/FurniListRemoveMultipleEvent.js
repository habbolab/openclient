var FurniListRemoveMultipleEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniListRemoveMultipleEvent");
  }
  constructor(e) {
    super(e, FurniListRemoveMultipleParser);
  }
  getParser() {
    return this._parser;
  }
};
