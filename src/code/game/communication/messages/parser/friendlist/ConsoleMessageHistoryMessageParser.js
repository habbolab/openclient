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
  parse(wrapper) {
    this._chatId = wrapper.readInteger();
    this._historyFragment = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._historyFragment.push(new MessageHistoryEntry(wrapper));
    return true;
  }
};
