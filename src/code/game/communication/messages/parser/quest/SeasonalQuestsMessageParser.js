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
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._quests.push(new QuestMessageData(wrapper));
    return true;
  }
};
