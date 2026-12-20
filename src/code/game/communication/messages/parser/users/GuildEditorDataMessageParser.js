var GuildEditorDataMessageParser = class {
  static {
    __name(this, "GuildEditorDataMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(wrapper) {
    this.data = new GuildEditorData(wrapper);
    return true;
  }
};
