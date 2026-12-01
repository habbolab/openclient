var Game2InArenaQueueMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2InArenaQueueMessageEvent");
  }
  constructor(e) {
    super(e, Game2InArenaQueueMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
