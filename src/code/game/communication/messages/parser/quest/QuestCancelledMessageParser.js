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
  parse(wrapper) {
    this._expired = wrapper.readBoolean();
    this._quest = new QuestMessageData(wrapper);
    return true;
  }
};
