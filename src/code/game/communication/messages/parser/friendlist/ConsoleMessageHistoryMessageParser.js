var ConsoleMessageHistoryMessageParser = class {
  static {
    __name(this, "ConsoleMessageHistoryMessageParser");
  }
  _chatId = 0;
  _historyFragment = [];
  get chatId() {
    return this._chatId;
  }
  get historyFragment() {
    return this._historyFragment;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._chatId = e.readInteger();
    this._historyFragment = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._historyFragment.push(new MessageHistoryEntry(e));
    return true;
  }
};
