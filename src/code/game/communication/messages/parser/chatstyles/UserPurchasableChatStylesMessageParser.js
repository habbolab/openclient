var UserPurchasableChatStylesMessageParser = class {
  static {
    __name(this, "UserPurchasableChatStylesMessageParser");
  }
  _chatStyleIds = null;
  flush() {
    this._chatStyleIds = null;
    return true;
  }
  parse(wrapper) {
    this._chatStyleIds = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._chatStyleIds.push(wrapper.readInteger());
    return true;
  }
  get chatStyleIds() {
    return this._chatStyleIds;
  }
};
