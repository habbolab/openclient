var MarketplaceItemStats = class {
  static {
    __name(this, "MarketplaceItemStats");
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
  set averagePrice(averagePrice) {
    this._averagePrice = averagePrice;
  }
  get offerCount() {
    return this._offerCount_;
  }
  set offerCount(offerCount_) {
    this._offerCount_ = offerCount_;
  }
  get historyLength() {
    return this._historyLength;
  }
  set historyLength(historyLength) {
    this._historyLength = historyLength;
  }
  get dayOffsets() {
    return this._dayOffsets;
  }
  set dayOffsets(dayOffsets) {
    this._dayOffsets = dayOffsets.slice();
  }
  get averagePrices() {
    return this._averagePrices;
  }
  set averagePrices(averagePrices) {
    this._averagePrices = averagePrices.slice();
  }
  get soldAmounts() {
    return this._soldAmounts;
  }
  set soldAmounts(soldAmounts) {
    this._soldAmounts = soldAmounts.slice();
  }
  get furniTypeId() {
    return this._furniTypeId;
  }
  set furniTypeId(furniTypeId) {
    this._furniTypeId = furniTypeId;
  }
  get furniCategoryId() {
    return this._furniCategoryId;
  }
  set furniCategoryId(furniCategoryId) {
    this._furniCategoryId = furniCategoryId;
  }
  get lowestCurrentPrice() {
    return this._lowestCurrentPrice;
  }
  set lowestCurrentPrice(lowestCurrentPrice) {
    this._lowestCurrentPrice = lowestCurrentPrice;
  }
  get suggestedPrice() {
    return this._suggestedPrice;
  }
  set suggestedPrice(suggestedPrice) {
    this._suggestedPrice = suggestedPrice;
  }
};
