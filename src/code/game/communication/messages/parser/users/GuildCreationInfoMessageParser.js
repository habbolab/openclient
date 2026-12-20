var GuildCreationInfoMessageParser = class {
  static {
    __name(this, "GuildCreationInfoMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(wrapper) {
    this.data = new GuildCreationData(wrapper);
    return true;
  }
};
