var GroupMembershipRequestedMessageParser = class {
  static {
    __name(this, "GroupMembershipRequestedMessageParser");
  }
  groupId = 0;
  requester = null;
  flush() {
    this.requester = null;
    return true;
  }
  parse(e) {
    this.groupId = e.readInteger();
    this.requester = new MemberData(e);
    return true;
  }
};
