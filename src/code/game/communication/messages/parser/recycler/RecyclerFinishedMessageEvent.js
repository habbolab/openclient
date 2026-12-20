var RecyclerFinishedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RecyclerFinishedMessageEvent");
  }
  static FINISHED_FAIL = 2;
  static FINISHED_OK = 1;
  constructor(callback) {
    super(callback, RecyclerFinishedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
