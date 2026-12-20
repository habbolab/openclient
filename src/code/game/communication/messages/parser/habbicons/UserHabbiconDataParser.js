var UserHabbiconDataParser = class {
  static {
    __name(this, "UserHabbiconDataParser");
  }
  parse(wrapper) {
    let userHabbiconData = new UserHabbiconData();
    userHabbiconData.habbiconId = wrapper.readInteger();
    userHabbiconData.habbiconState = wrapper.readInteger();
    return userHabbiconData;
  }
};
