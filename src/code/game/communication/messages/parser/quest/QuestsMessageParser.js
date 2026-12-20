var QuestsMessageParser = class {
  static {
    __name(this, "QuestsMessageParser");
  }
  _quests = [];
  _openWindow = false;
  get quests() {
    return this._quests;
  }
  get openWindow() {
    return this._openWindow;
  }
  flush() {
    this._quests = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._quests.push(new QuestMessageData(wrapper));
    this._openWindow = wrapper.readBoolean();
    return true;
  }
};
