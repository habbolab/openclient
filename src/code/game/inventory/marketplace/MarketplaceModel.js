var MarketplaceModel = class MarketplaceModel {
  constructor(
    controller,
    windowManagerComponent,
    communication,
    assetLibraryCollection,
    roomEngine,
    localizationManager,
  ) {
    this._controller = controller;
    this._communication = communication;
    this._view = new MarketplaceView(
      this,
      windowManagerComponent,
      assetLibraryCollection,
      roomEngine,
      localizationManager,
      this._controller,
    );
  }
  static {
    __name(this, "MarketplaceModel");
  }
  static DEFAULT_BULK_OFFER_LIMIT = 500;
  _disposed = false;
  _offerGroup = null;
  _offerItems = null;
  _isEnabled = false;
  _commission = 0;
  _tokenBatchPrice = 0;
  _tokenBatchSize = 0;
  _offerMinPrice = 0;
  _offerMaxPrice = 0;
  _expirationHours = 0;
  _averagePricePeriod = 0;
  _sellingFeePercentage = 0;
  _revenueLimit = 0;
  _halfTaxLimit = 0;
  _itemStatsCategory = 0;
  _itemStatsFurniId = 0;
  _view;
  _tokenPurchasePending = false;
  _nftOfferItem = null;
  _nftOfferClassName = null;
  _nftEnabled = false;
  _nftOfferMinPrice = 0;
  _nftOfferMaxPrice = 0;
  _nftExpirationMinutes = 0;
  _nftSellingFeePercentage = 0;
  _nftHalfTaxLimit = 0;
  get id() {
    return InventoryCategory.MARKETPLACE;
  }
  get disposed() {
    return this._disposed;
  }
  get controller() {
    return this._controller;
  }
  get isEnabled() {
    return this._isEnabled;
  }
  set isEnabled(isEnabled) {
    this._isEnabled = isEnabled;
  }
  get commission() {
    return this._commission;
  }
  set commission(commission) {
    this._commission = commission;
  }
  get tokenBatchPrice() {
    return this._tokenBatchPrice;
  }
  set tokenBatchPrice(tokenBatchPrice) {
    this._tokenBatchPrice = tokenBatchPrice;
  }
  get tokenBatchSize() {
    return this._tokenBatchSize;
  }
  set tokenBatchSize(tokenBatchSize) {
    this._tokenBatchSize = tokenBatchSize;
  }
  get offerMinPrice() {
    return this._nftOfferItem != null ? this._nftOfferMinPrice : this._offerMinPrice;
  }
  set offerMinPrice(offerMinPrice) {
    this._offerMinPrice = offerMinPrice;
  }
  get offerMaxPrice() {
    return this._nftOfferItem != null ? this._nftOfferMaxPrice : this._offerMaxPrice;
  }
  set offerMaxPrice(offerMaxPrice) {
    this._offerMaxPrice = offerMaxPrice;
  }
  get expirationHours() {
    return this._nftOfferItem != null ? Math.ceil(this._nftExpirationMinutes / 60) | 0 : this._expirationHours;
  }
  set expirationHours(expirationHours) {
    this._expirationHours = expirationHours;
  }
  get averagePricePeriod() {
    return this._averagePricePeriod;
  }
  set averagePricePeriod(averagePricePeriod) {
    this._averagePricePeriod = averagePricePeriod;
  }
  get sellingFeePercentage() {
    return this._nftOfferItem != null ? this._nftSellingFeePercentage : this._sellingFeePercentage;
  }
  set sellingFeePercentage(sellingFeePercentage) {
    this._sellingFeePercentage = sellingFeePercentage;
  }
  get revenueLimit() {
    return this._revenueLimit;
  }
  set revenueLimit(revenueLimit) {
    this._revenueLimit = revenueLimit;
  }
  get halfTaxLimit() {
    return this._nftOfferItem != null ? this._nftHalfTaxLimit : this._halfTaxLimit;
  }
  set halfTaxLimit(halfTaxLimit) {
    this._halfTaxLimit = halfTaxLimit;
  }
  get expirationDays() {
    return this._nftOfferItem != null ? this._nftExpirationMinutes / 1440 : this._expirationHours / 24;
  }
  get isNftOffer() {
    return this._nftOfferItem != null;
  }
  get nftEnabled() {
    return this._nftEnabled;
  }
  set nftEnabled(nftEnabled) {
    this._nftEnabled = nftEnabled;
  }
  set nftOfferMinPrice(price) {
    this._nftOfferMinPrice = price | 0;
  }
  set nftOfferMaxPrice(price) {
    this._nftOfferMaxPrice = price | 0;
  }
  set nftExpirationMinutes(minutes) {
    this._nftExpirationMinutes = minutes | 0;
  }
  set nftSellingFeePercentage(percentage) {
    this._nftSellingFeePercentage = percentage | 0;
  }
  set nftHalfTaxLimit(limit) {
    this._nftHalfTaxLimit = limit | 0;
  }
  makeNftOffer(price) {
    if (this._nftOfferItem != null) {
      this.send(
        new MakeNftMarketplaceOfferMessageComposer(
          this._nftOfferItem.isWallItem ? 2 : 1,
          this._nftOfferItem.ref,
          price,
        ),
      );
      this.releaseItems();
    }
  }
  getNftItemStats() {
    if (!(this._nftOfferClassName == null || this._nftOfferClassName.length === 0)) {
      this.send(new GetNftMarketplaceItemStatsComposer(this._nftOfferClassName));
    }
  }
  startOfferMaking(nftOfferItem, nftOfferClassName) {
    if (!(!this._nftEnabled || nftOfferItem == null || !nftOfferClassName)) {
      if (this._offerGroup != null || this._nftOfferItem != null) {
        this._view?.showBuyTokens();
        return;
      }
      this._nftOfferItem = nftOfferItem;
      this._nftOfferClassName = nftOfferClassName;
      this._view.showMakeNftOffer(nftOfferItem);
    }
  }
  setNftItemStats(marketplaceItemStats) {
    if (!(marketplaceItemStats == null || !this.isNftOffer || !this._view)) {
      this._view.updateItemStats(marketplaceItemStats, this._averagePricePeriod);
    }
  }
  get bulkOfferLimit() {
    let integer = this._controller?.getInteger("marketplace.bulkOfferLimit", 0) ?? 0;
    return integer > 0 ? integer : MarketplaceModel.DEFAULT_BULK_OFFER_LIMIT;
  }
  dispose() {
    if (!this._disposed) {
      this.releaseItems();
      this._view?.dispose();
      this._view = null;
      this._controller = null;
      this._communication = null;
      this._disposed = true;
    }
  }
  releaseItems() {
    this._view?.closeBuyTokensWindow();
    if (this._controller?.furniModel != null && this._offerItems != null && this._offerGroup != null) {
      let itemIds = new Set();
      for (let furnitureItem of this._offerItems) itemIds.add(furnitureItem.id);
      this._controller.furniModel.removeLocksFor(this._offerGroup, itemIds);
    }
    this._offerItems = null;
    this._offerGroup = null;
    this._nftOfferItem = null;
    this._nftOfferClassName = null;
  }
  cancelOfferMaking() {
    this.releaseItems();
  }
  requestOfferMaking(offerGroup) {
    if (offerGroup != null) {
      if (this._offerGroup != null || this._nftOfferItem != null) {
        this._view?.showBuyTokens();
        return;
      }
      if (this._controller?.furniModel != null) {
        this._offerGroup = offerGroup;
        this.send(new GetMarketplaceCanMakeOfferMessageComposer());
      }
    }
  }
  buyMarketplaceTokens() {
    this.send(new BuyMarketplaceTokensMessageComposer());
    this._tokenPurchasePending = true;
  }
  makeOffer(price, amount, recipientId = null) {
    if (this._offerItems == null || this._offerItems.length === 0) return;
    let offerCount = Math.max(1, Math.min(Math.trunc(amount), this._offerItems.length));
    let itemRefs = [];
    for (let i = 0; i < offerCount; i++) itemRefs.push(this._offerItems[i].ref);
    let itemType = this._offerItems[0].isWallItem
      ? MakeOfferMessageComposer.OFFER_ITEM_TYPE_WALL
      : MakeOfferMessageComposer.OFFER_ITEM_TYPE_FLOOR;
    if (recipientId == null) this.send(new MakeOfferMessageComposer(price, itemType, itemRefs));
    else if (this._controller?.friendList?.getFriend(recipientId) != null)
      this.send(new MakePrivateOfferMessageComposer(price, itemType, itemRefs, recipientId));
    else {
      let localization = this._controller?.localization;
      this._view?.showAlert(
        localization?.getLocalization("inventory.marketplace.result.title.failure", "Marketplace offer failed") ??
          "Marketplace offer failed",
        localization?.getLocalization("inventory.marketplace.result.7", "Choose a friend to receive this offer.") ??
          "Choose a friend to receive this offer.",
      );
    }
    this.releaseItems();
  }
  getItemStats() {
    let offerItem = this.getOfferItem();
    if (offerItem == null) return;
    let statsCategory = this.resolveStatsRequestCategory(offerItem);
    let posterId = null;
    if (offerItem.category === FurniCategory.POSTER) {
      if (offerItem.stuffData != null) {
        posterId = offerItem.stuffData.getLegacyString();
      } else {
        if (!Number.isNaN(offerItem.extra)) {
          posterId = String(Math.trunc(offerItem.extra));
        }
      }
    }
    this._itemStatsCategory = statsCategory;
    this._itemStatsFurniId = offerItem.type;
    this.send(new GetMarketplaceItemStatsComposer(statsCategory, offerItem.type, posterId));
  }
  proceedOfferMaking(result, tokenCount) {
    this._tokenPurchasePending = false;
    if (!(this._offerGroup == null || this._offerItems != null))
      switch (result) {
        case 1:
          if (this._controller?.furniModel == null) {
            this.releaseItems();
            return;
          }
          this._offerItems = this._controller.furniModel.lockAllSellable(this._offerGroup);
          if (this._offerItems == null || this._offerItems.length === 0) {
            this.releaseItems();
            return;
          }
          this._view?.showMakeOffer(this._offerItems[0], Math.min(this._offerItems.length, this.bulkOfferLimit));
          break;
        case 2:
          this.releaseItems();
          this._view?.showAlert(
            "${inventory.marketplace.no_trading_privilege.title}",
            "${inventory.marketplace.no_trading_privilege.info}",
          );
          break;
        case 3:
          this.releaseItems();
          this._view?.showAlert(
            "${inventory.marketplace.no_trading_pass.title}",
            "${inventory.marketplace.no_trading_pass.info}",
          );
          break;
        case 4:
          this._view?.showBuyTokensWindow(this._tokenBatchPrice, this._tokenBatchSize);
          break;
        case 5:
          this.releaseItems();
          break;
        case 6:
          this.releaseItems();
          this._view?.showAlert(
            "${inventory.marketplace.trading_lock.title}",
            "${inventory.marketplace.trading_lock.info}",
          );
          break;
      }
  }
  endOfferMaking(result) {
    this._view?.showResult(result);
  }
  setItemStats(marketplaceItemStats) {
    if (marketplaceItemStats != null) {
      if (!(
        marketplaceItemStats.furniCategoryId !== this._itemStatsCategory ||
        marketplaceItemStats.furniTypeId !== this._itemStatsFurniId
      )) {
        this._view?.updateItemStats(marketplaceItemStats, this._averagePricePeriod);
      }
    }
  }
  setAveragePrice(furniCategoryId, furniTypeId, averagePrice) {
    let marketplaceItemStats = new MarketplaceItemStats();
    marketplaceItemStats.furniCategoryId = furniCategoryId;
    marketplaceItemStats.furniTypeId = furniTypeId;
    marketplaceItemStats.averagePrice = averagePrice;
    this.setItemStats(marketplaceItemStats);
  }
  resolveStatsRequestCategory(furnitureItem) {
    return furnitureItem != null && furnitureItem.stuffData != null && furnitureItem.stuffData.uniqueSerialNumber > 0
      ? GetMarketplaceItemStatsComposer.CATEGORY_UNIQUE_LIMITED
      : furnitureItem != null && furnitureItem.isWallItem
        ? GetMarketplaceItemStatsComposer.FURNITYPE_WALL
        : GetMarketplaceItemStatsComposer.FURNITYPE_STUFF;
  }
  onNotEnoughCredits() {
    if (this._tokenPurchasePending) {
      this._tokenPurchasePending = false;
      this.releaseItems();
    }
  }
  requestInitialization() {
    this.send(new GetMarketplaceConfigurationMessageComposer());
  }
  getOfferItem() {
    return this._offerItems != null && this._offerItems.length > 0
      ? (this._offerItems[0] ?? null)
      : this._offerGroup != null
        ? this._offerGroup.getOneForSelling()
        : null;
  }
  getOfferItemRefs() {
    let refs = [];
    if (this._offerItems == null) return refs;
    for (let furnitureItem of this._offerItems) refs.push(furnitureItem.ref);
    return refs;
  }
  getWindowContainer() {
    return null;
  }
  categorySwitch(category) {}
  subCategorySwitch(subCategory) {}
  closingInventoryView() {}
  updateView() {}
  selectItemById(itemId) {}
  send(messageComposer) {
    if (messageComposer != null && this._communication?.connection != null) {
      this._communication.connection.send(messageComposer);
    }
  }
};
