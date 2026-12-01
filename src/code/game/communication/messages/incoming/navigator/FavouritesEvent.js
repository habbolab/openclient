var FavouritesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FavouritesEvent");
  }
  constructor(e) {
    super(e, FavouritesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
