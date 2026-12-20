var FavouritesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FavouritesEvent");
  }
  constructor(callback) {
    super(callback, FavouritesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
