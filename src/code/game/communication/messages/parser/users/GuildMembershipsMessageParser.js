var GuildMembershipsMessageParser = class {
  static {
    __name(this, "GuildMembershipsMessageParser");
  }
  guilds = [];
  flush() {
    this.guilds = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.guilds.push(new HabboGroupEntryData(e));
    return true;
  }
};
