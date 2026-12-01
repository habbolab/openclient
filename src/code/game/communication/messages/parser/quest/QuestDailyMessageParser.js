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
  parse(e) {
    if (e.readBoolean()) {
      this._quest = new QuestMessageData(e);
      this._easyQuestCount = e.readInteger();
      this._hardQuestCount = e.readInteger();
    }
    return true;
  }
};
