var GuildEditorDataMessageParser = class {
  static {
    __name(this, "GuildEditorDataMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(e) {
    this.data = new GuildEditorData(e);
    return true;
  }
};
