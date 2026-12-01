var GuildMembersMessageParser = class {
  static {
    __name(this, "GuildMembersMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(e) {
    this.data = new GuildMemberData(e);
    return true;
  }
};
