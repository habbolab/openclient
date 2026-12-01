var UserHabbiconDataParser = class {
  static {
    __name(this, "UserHabbiconDataParser");
  }
  parse(e) {
    let t = new UserHabbiconData();
    t.habbiconId = e.readInteger();
    t.habbiconState = e.readInteger();
    return t;
  }
};
