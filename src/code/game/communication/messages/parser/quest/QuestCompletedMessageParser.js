var QuestCompletedMessageParser = class {
  static {
    __name(this, "QuestCompletedMessageParser");
  }
  _questData = null;
  _showDialog = false;
  get questData() {
    return this._questData;
  }
  get showDialog() {
    return this._showDialog;
  }
  flush() {
    this._questData = null;
    return true;
  }
  parse(wrapper) {
    this._questData = new QuestMessageData(wrapper);
    this._showDialog = wrapper.readBoolean();
    return true;
  }
};
