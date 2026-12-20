var TradeNftItem = class extends CollectibleBaseItem {
  static {
    __name(this, "TradeNftItem");
  }
  assetId;
  constructor(wrapper) {
    let t = wrapper.readLong();
    super(wrapper);
    this.assetId = t;
  }
};
