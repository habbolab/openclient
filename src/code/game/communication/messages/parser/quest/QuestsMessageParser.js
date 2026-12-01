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
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._quests.push(new QuestMessageData(e));
    this._openWindow = e.readBoolean();
    return true;
  }
};
