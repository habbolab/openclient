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
  parse(wrapper) {
    this.groupId = wrapper.readInteger();
    this.requester = new MemberData(wrapper);
    return true;
  }
};
