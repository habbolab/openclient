var TradeNftItem = class extends CollectibleBaseItem {
  static {
    __name(this, "TradeNftItem");
  }
  assetId;
  constructor(e) {
    let t = e.readLong();
    super(e);
    this.assetId = t;
  }
};
