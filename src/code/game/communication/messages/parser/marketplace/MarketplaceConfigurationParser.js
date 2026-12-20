var MarketplaceConfigurationParser = class {
  static {
    __name(this, "MarketplaceConfigurationParser");
  }
  _isEnabled = false;
  _commission = 0;
  _tokenBatchPrice = 0;
  _tokenBatchSize = 0;
  _offerMaxPrice = 0;
  _offerMinPrice = 0;
  _expirationHours = 0;
  _averagePricePeriod = 0;
  _sellingFeePercentage = 0;
  _revenueLimit = 0;
  _halfTaxLimit = 0;
  _nftEnabled = false;
  _nftOfferMinPrice = 0;
  _nftOfferMaxPrice = 0;
  _nftExpirationMinutes = 0;
  _nftAveragePricePeriod = 0;
  _nftSellingFeePercentage = 0;
  _nftHalfTaxLimit = 0;
  get isEnabled() {
    return this._isEnabled;
  }
  get commission() {
    return this._commission;
  }
  get tokenBatchPrice() {
    return this._tokenBatchPrice;
  }
  get tokenBatchSize() {
    return this._tokenBatchSize;
  }
  get offerMinPrice() {
    return this._offerMinPrice;
  }
  get offerMaxPrice() {
    return this._offerMaxPrice;
  }
  get expirationHours() {
    return this._expirationHours;
  }
  get averagePricePeriod() {
    return this._averagePricePeriod;
  }
  get tokensBatchSize() {
    return this._tokenBatchSize;
  }
  get sellingFeePercentage() {
    return this._sellingFeePercentage;
  }
  get revenueLimit() {
    return this._revenueLimit;
  }
  get halfTaxLimit() {
    return this._halfTaxLimit;
  }
  get nftEnabled() {
    return this._nftEnabled;
  }
  get nftOfferMinPrice() {
    return this._nftOfferMinPrice;
  }
  get nftOfferMaxPrice() {
    return this._nftOfferMaxPrice;
  }
  get nftExpirationMinutes() {
    return this._nftExpirationMinutes;
  }
  get nftAveragePricePeriod() {
    return this._nftAveragePricePeriod;
  }
  get nftSellingFeePercentage() {
    return this._nftSellingFeePercentage;
  }
  get nftHalfTaxLimit() {
    return this._nftHalfTaxLimit;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._isEnabled = wrapper.readBoolean();
    this._commission = wrapper.readInteger();
    this._tokenBatchPrice = wrapper.readInteger();
    this._tokenBatchSize = wrapper.readInteger();
    this._offerMinPrice = wrapper.readInteger();
    this._offerMaxPrice = wrapper.readInteger();
    this._expirationHours = wrapper.readInteger();
    this._averagePricePeriod = wrapper.readInteger();
    this._sellingFeePercentage = wrapper.readInteger();
    this._revenueLimit = wrapper.readInteger();
    this._halfTaxLimit = wrapper.readInteger();
    this._nftEnabled = false;
    this._nftOfferMinPrice = 0;
    this._nftOfferMaxPrice = 0;
    this._nftExpirationMinutes = 0;
    this._nftAveragePricePeriod = 0;
    this._nftSellingFeePercentage = 0;
    this._nftHalfTaxLimit = 0;
    if (wrapper.bytesAvailable > 0) {
      this._nftEnabled = wrapper.readBoolean();
      this._nftOfferMinPrice = wrapper.readInteger();
      this._nftOfferMaxPrice = wrapper.readInteger();
      this._nftExpirationMinutes = wrapper.readInteger();
      this._nftAveragePricePeriod = wrapper.readInteger();
      this._nftSellingFeePercentage = wrapper.readInteger();
      this._nftHalfTaxLimit = wrapper.readInteger();
    }
    return true;
  }
};
