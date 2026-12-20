var GuildMembersMessageParser = class {
  static {
    __name(this, "GuildMembersMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(wrapper) {
    this.data = new GuildMemberData(wrapper);
    return true;
  }
};
