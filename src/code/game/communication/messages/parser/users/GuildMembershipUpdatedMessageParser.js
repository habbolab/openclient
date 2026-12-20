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
  parse(wrapper) {
    this.guildId = wrapper.readInteger();
    this.data = new MemberData(wrapper);
    return true;
  }
};
