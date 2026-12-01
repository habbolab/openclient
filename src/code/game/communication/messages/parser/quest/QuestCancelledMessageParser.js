var QuestCancelledMessageParser = class {
  static {
    __name(this, "QuestCancelledMessageParser");
  }
  _expired = false;
  _quest = null;
  get expired() {
    return this._expired;
  }
  get quest() {
    return this._quest;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._expired = e.readBoolean();
    this._quest = new QuestMessageData(e);
    return true;
  }
};
