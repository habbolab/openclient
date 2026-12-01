var UserPurchasableChatStylesMessageParser = class {
  static {
    __name(this, "UserPurchasableChatStylesMessageParser");
  }
  _chatStyleIds = null;
  flush() {
    this._chatStyleIds = null;
    return true;
  }
  parse(e) {
    this._chatStyleIds = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._chatStyleIds.push(e.readInteger());
    return true;
  }
  get chatStyleIds() {
    return this._chatStyleIds;
  }
};
