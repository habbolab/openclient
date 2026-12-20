var GuildEditInfoMessageParser = class {
  static {
    __name(this, "GuildEditInfoMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(wrapper) {
    this.data = new GuildEditData(wrapper);
    return true;
  }
};
