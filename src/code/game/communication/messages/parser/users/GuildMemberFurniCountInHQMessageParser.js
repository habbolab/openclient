var GuildMemberFurniCountInHQMessageParser = class {
  static {
    __name(this, "GuildMemberFurniCountInHQMessageParser");
  }
  userId = 0;
  furniCount = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.userId = wrapper.readInteger();
    this.furniCount = wrapper.readInteger();
    return true;
  }
};
