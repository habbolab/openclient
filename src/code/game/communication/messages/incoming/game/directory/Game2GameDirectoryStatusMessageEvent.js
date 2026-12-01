var Game2GameDirectoryStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameDirectoryStatusMessageEvent");
  }
  constructor(e) {
    super(e, Game2GameDirectoryStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
