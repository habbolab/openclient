var MarketplaceItemStatsParser = class {
  static {
    __name(this, "MarketplaceItemStatsParser");
  }
  _averagePrice = 0;
  _offerCount_ = 0;
  _historyLength = 0;
  _dayOffsets = [];
  _averagePrices = [];
  _soldAmounts = [];
  _furniTypeId = 0;
  _furniCategoryId = 0;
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
  get furniTypeId() {
    return this._furniTypeId;
  }
  get furniCategoryId() {
    return this._furniCategoryId;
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
  parse(wrapper) {
    this._averagePrice = wrapper.readInteger();
    this._offerCount_ = wrapper.readInteger();
    this._historyLength = wrapper.readInteger();
    let count = wrapper.readInteger();
    this._dayOffsets = [];
    this._averagePrices = [];
    this._soldAmounts = [];
    for (let i = 0; i < count; i++) {
      this._dayOffsets.push(wrapper.readInteger());
      this._averagePrices.push(wrapper.readInteger());
      this._soldAmounts.push(wrapper.readInteger());
    }
    this._furniCategoryId = wrapper.readInteger();
    this._furniTypeId = wrapper.readInteger();
    this._lowestCurrentPrice = wrapper.readInteger();
    this._suggestedPrice = wrapper.readInteger();
    return true;
  }
};
