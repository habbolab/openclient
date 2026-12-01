var GuildEditInfoMessageParser = class {
  static {
    __name(this, "GuildEditInfoMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(e) {
    this.data = new GuildEditData(e);
    return true;
  }
};
