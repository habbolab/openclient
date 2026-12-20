var TradeNftItem = class extends CollectibleBaseItem {
  static {
    __name(this, "TradeNftItem");
  }
  assetId;
  constructor(wrapper) {
    let assetId = wrapper.readLong();
    super(wrapper);
    this.assetId = assetId;
  }
};
