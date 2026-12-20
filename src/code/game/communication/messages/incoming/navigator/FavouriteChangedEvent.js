var FavouriteChangedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FavouriteChangedEvent");
  }
  constructor(callback) {
    super(callback, FavouriteChangedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
