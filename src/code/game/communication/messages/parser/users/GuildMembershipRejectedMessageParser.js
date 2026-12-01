var GuildMembershipRejectedMessageParser = class {
  static {
    __name(this, "GuildMembershipRejectedMessageParser");
  }
  guildId = 0;
  userId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.guildId = e.readInteger();
    this.userId = e.readInteger();
    return true;
  }
};
