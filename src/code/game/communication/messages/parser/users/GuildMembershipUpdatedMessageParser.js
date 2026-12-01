var GuildMembershipUpdatedMessageParser = class {
  static {
    __name(this, "GuildMembershipUpdatedMessageParser");
  }
  guildId = 0;
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(e) {
    this.guildId = e.readInteger();
    this.data = new MemberData(e);
    return true;
  }
};
