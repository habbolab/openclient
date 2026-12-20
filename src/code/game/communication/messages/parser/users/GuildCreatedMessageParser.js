var GuildCreatedMessageParser = class {
  static {
    __name(this, "GuildCreatedMessageParser");
  }
  baseRoomId = 0;
  groupId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.baseRoomId = wrapper.readInteger();
    this.groupId = wrapper.readInteger();
    return true;
  }
};
