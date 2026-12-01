var SeasonalQuestsMessageParser = class {
  static {
    __name(this, "SeasonalQuestsMessageParser");
  }
  _quests = [];
  get quests() {
    return this._quests;
  }
  flush() {
    this._quests = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._quests.push(new QuestMessageData(e));
    return true;
  }
};
