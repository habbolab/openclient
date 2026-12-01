var HabbiconShopCollectionDataParser = class {
  static {
    __name(this, "HabbiconShopCollectionDataParser");
  }
  _habbiconDataParser = new HabbiconDataParser();
  parse(e) {
    let t = new HabbiconShopCollectionData();
    t.collectionId = e.readInteger();
    t.name = e.readString();
    t.completed = e.readBoolean();
    t.rewardHabbiconId = e.readInteger();
    t.rewardState = e.readInteger();
    t.priceCredits = e.readInteger();
    t.priceActivityPoints = e.readInteger();
    t.activityPointType = e.readInteger();
    t.habbicons = [];
    let r = e.readInteger();
    for (let a = 0; a < r; a++) t.habbicons.push(this._habbiconDataParser.parse(e));
    return t;
  }
};
