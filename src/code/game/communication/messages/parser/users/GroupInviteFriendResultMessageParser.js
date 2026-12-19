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
  parse(e) {
    this.groupId = e.readInteger();
    this.userId = e.readInteger();
    this.resultCode = e.readInteger();
    return true;
  }
};
