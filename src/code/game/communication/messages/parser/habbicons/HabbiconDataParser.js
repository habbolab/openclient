var HabbiconDataParser = class {
  static {
    __name(this, "HabbiconDataParser");
  }
  parse(wrapper) {
    let habbiconData = new HabbiconData();
    habbiconData.habbiconId = wrapper.readInteger();
    habbiconData.name = wrapper.readString();
    habbiconData.collectionId = wrapper.readInteger();
    habbiconData.state = wrapper.readInteger();
    habbiconData.priceCredits = wrapper.readInteger();
    habbiconData.priceActivityPoints = wrapper.readInteger();
    habbiconData.activityPointType = wrapper.readInteger();
    return habbiconData;
  }
};
