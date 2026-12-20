var InstantMessageRegistryItem = class {
  constructor(index, userId, userName, text) {
    this.index = index;
    this.userId = userId;
    this.userName = userName;
    this.text = text;
    this._chatTime = new Date();
  }
  static {
    __name(this, "InstantMessageRegistryItem");
  }
  _chatTime;
  selected = false;
};
