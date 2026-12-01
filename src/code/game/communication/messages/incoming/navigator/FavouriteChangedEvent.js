var FavouriteChangedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FavouriteChangedEvent");
  }
  constructor(e) {
    super(e, FavouriteChangedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
