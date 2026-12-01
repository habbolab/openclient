var NftMarketplaceItemStatsParser = class {
  static {
    __name(this, "NftMarketplaceItemStatsParser");
  }
  _averagePrice = 0;
  _offerCount_ = 0;
  _historyLength = 0;
  _dayOffsets = null;
  _averagePrices = null;
  _soldAmounts = null;
  _lowestCurrentPrice = 0;
  _suggestedPrice = 0;
  get averagePrice() {
    return this._averagePrice;
  }
  get offerCount() {
    return this._offerCount_;
  }
  get historyLength() {
    return this._historyLength;
  }
  get dayOffsets() {
    return this._dayOffsets;
  }
  get averagePrices() {
    return this._averagePrices;
  }
  get soldAmounts() {
    return this._soldAmounts;
  }
  get lowestCurrentPrice() {
    return this._lowestCurrentPrice;
  }
  get suggestedPrice() {
    return this._suggestedPrice;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._averagePrice = e.readInteger();
    this._offerCount_ = e.readInteger();
    this._historyLength = e.readInteger();
    let t = e.readInteger();
    this._dayOffsets = [];
    this._averagePrices = [];
    this._soldAmounts = [];
    for (let r = 0; r < t; r++) {
      this._dayOffsets.push(e.readInteger());
      this._averagePrices.push(e.readInteger());
      this._soldAmounts.push(e.readInteger());
    }
    this._lowestCurrentPrice = e.readInteger();
    this._suggestedPrice = e.readInteger();
    return true;
  }
};
