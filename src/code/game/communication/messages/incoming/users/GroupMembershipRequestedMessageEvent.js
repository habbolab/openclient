var GroupMembershipRequestedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupMembershipRequestedMessageEvent");
  }
  constructor(callback) {
    super(callback, GroupMembershipRequestedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
