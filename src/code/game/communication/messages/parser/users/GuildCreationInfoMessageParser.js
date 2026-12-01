var GuildCreationInfoMessageParser = class {
  static {
    __name(this, "GuildCreationInfoMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(e) {
    this.data = new GuildCreationData(e);
    return true;
  }
};
