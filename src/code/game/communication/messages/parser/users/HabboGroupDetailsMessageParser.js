var HabboGroupDetailsMessageParser = class {
  static {
    __name(this, "HabboGroupDetailsMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(e) {
    this.data = new HabboGroupDetailsData(e);
    return true;
  }
};
