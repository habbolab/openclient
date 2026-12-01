var QuestMessageParser = class {
  static {
    __name(this, "QuestMessageParser");
  }
  _quest = null;
  get quest() {
    return this._quest;
  }
  flush() {
    this._quest = null;
    return true;
  }
  parse(e) {
    this._quest = new QuestMessageData(e);
    return true;
  }
};
