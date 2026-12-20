var Game2InArenaQueueMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2InArenaQueueMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2InArenaQueueMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
