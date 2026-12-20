var Game2GameDirectoryStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameDirectoryStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2GameDirectoryStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
