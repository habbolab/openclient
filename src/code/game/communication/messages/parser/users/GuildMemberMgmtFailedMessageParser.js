var GuildMemberMgmtFailedMessageParser = class {
  static {
    __name(this, "GuildMemberMgmtFailedMessageParser");
  }
  guildId = 0;
  reason = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.guildId = e.readInteger();
    this.reason = e.readInteger();
    return true;
  }
};
