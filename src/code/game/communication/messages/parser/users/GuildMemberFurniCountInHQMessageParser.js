var GuildMemberFurniCountInHQMessageParser = class {
  static {
    __name(this, "GuildMemberFurniCountInHQMessageParser");
  }
  userId = 0;
  furniCount = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.userId = e.readInteger();
    this.furniCount = e.readInteger();
    return true;
  }
};
