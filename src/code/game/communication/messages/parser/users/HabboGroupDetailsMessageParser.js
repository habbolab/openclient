var HabboGroupDetailsMessageParser = class {
  static {
    __name(this, "HabboGroupDetailsMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(wrapper) {
    this.data = new HabboGroupDetailsData(wrapper);
    return true;
  }
};
