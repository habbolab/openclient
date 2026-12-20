var GuildMemberMgmtFailedMessageParser = class {
  static {
    __name(this, "GuildMemberMgmtFailedMessageParser");
  }
  guildId = 0;
  reason = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.guildId = wrapper.readInteger();
    this.reason = wrapper.readInteger();
    return true;
  }
};
