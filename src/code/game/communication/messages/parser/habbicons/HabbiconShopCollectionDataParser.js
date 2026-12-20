var HabbiconShopCollectionDataParser = class {
  static {
    __name(this, "HabbiconShopCollectionDataParser");
  }
  _habbiconDataParser = new HabbiconDataParser();
  parse(wrapper) {
    let habbiconShopCollectionData = new HabbiconShopCollectionData();
    habbiconShopCollectionData.collectionId = wrapper.readInteger();
    habbiconShopCollectionData.name = wrapper.readString();
    habbiconShopCollectionData.completed = wrapper.readBoolean();
    habbiconShopCollectionData.rewardHabbiconId = wrapper.readInteger();
    habbiconShopCollectionData.rewardState = wrapper.readInteger();
    habbiconShopCollectionData.priceCredits = wrapper.readInteger();
    habbiconShopCollectionData.priceActivityPoints = wrapper.readInteger();
    habbiconShopCollectionData.activityPointType = wrapper.readInteger();
    habbiconShopCollectionData.habbicons = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) habbiconShopCollectionData.habbicons.push(this._habbiconDataParser.parse(wrapper));
    return habbiconShopCollectionData;
  }
};
