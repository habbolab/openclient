var HabbiconDataParser = class {
  static {
    __name(this, "HabbiconDataParser");
  }
  parse(e) {
    let t = new HabbiconData();
    t.habbiconId = e.readInteger();
    t.name = e.readString();
    t.collectionId = e.readInteger();
    t.state = e.readInteger();
    t.priceCredits = e.readInteger();
    t.priceActivityPoints = e.readInteger();
    t.activityPointType = e.readInteger();
    return t;
  }
};
