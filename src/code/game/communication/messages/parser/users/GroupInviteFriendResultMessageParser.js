var GroupInviteFriendResultMessageParser = class {
  static {
    __name(this, "GroupInviteFriendResultMessageParser");
  }
  groupId = 0;
  userId = 0;
  resultCode = 0;
  flush() {
    this.groupId = 0;
    this.userId = 0;
    this.resultCode = 0;
    return true;
  }
  parse(wrapper) {
    this.groupId = wrapper.readInteger();
    this.userId = wrapper.readInteger();
    this.resultCode = wrapper.readInteger();
    return true;
  }
};
