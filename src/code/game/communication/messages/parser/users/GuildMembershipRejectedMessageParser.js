var GuildMembershipRejectedMessageParser = class {
  static {
    __name(this, "GuildMembershipRejectedMessageParser");
  }
  guildId = 0;
  userId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.guildId = wrapper.readInteger();
    this.userId = wrapper.readInteger();
    return true;
  }
};
