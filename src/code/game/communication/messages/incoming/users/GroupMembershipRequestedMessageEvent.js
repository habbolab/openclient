var GroupMembershipRequestedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupMembershipRequestedMessageEvent");
  }
  constructor(e) {
    super(e, GroupMembershipRequestedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
