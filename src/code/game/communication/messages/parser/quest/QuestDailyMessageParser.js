var QuestDailyMessageParser = class {
  static {
    __name(this, "QuestDailyMessageParser");
  }
  _quest = null;
  _easyQuestCount = 0;
  _hardQuestCount = 0;
  get quest() {
    return this._quest;
  }
  get easyQuestCount() {
    return this._easyQuestCount;
  }
  get hardQuestCount() {
    return this._hardQuestCount;
  }
  flush() {
    this._quest = null;
    return true;
  }
  parse(wrapper) {
    if (wrapper.readBoolean()) {
      this._quest = new QuestMessageData(wrapper);
      this._easyQuestCount = wrapper.readInteger();
      this._hardQuestCount = wrapper.readInteger();
    }
    return true;
  }
};
