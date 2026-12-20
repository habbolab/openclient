var GuildMembershipsMessageParser = class {
  static {
    __name(this, "GuildMembershipsMessageParser");
  }
  guilds = [];
  flush() {
    this.guilds = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.guilds.push(new HabboGroupEntryData(wrapper));
    return true;
  }
};
