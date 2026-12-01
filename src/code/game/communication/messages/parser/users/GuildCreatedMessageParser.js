var GuildCreatedMessageParser = class {
  static {
    __name(this, "GuildCreatedMessageParser");
  }
  baseRoomId = 0;
  groupId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.baseRoomId = e.readInteger();
    this.groupId = e.readInteger();
    return true;
  }
};
