var MarketPlaceLogic = class MarketPlaceLogic {
  constructor(catalog, windowManager, roomEngine) {
    this._catalog = catalog;
    this._windowManager = windowManager;
    this._roomEngine = roomEngine;
    this.getConfiguration();
  }
  static {
    __name(this, "MarketPlaceLogic");
  }
  CONFIRMATION_TYPE_BUY = 1;
  CONFIRMATION_TYPE_PRICE_CHANGED = 2;
  CONFIRMATION_TYPE_NOT_AVAILABLE = 3;
  static TYPE_POSTER = "poster";
  _visualization = null;
  _confirmationDialog = null;
  _privateOffers = null;
  _latestOffers = null;
  _latestOwnOffers = null;
  _creditsWaiting = 0;
  _averagePricePeriod = -1;
  _itemStats = null;
  _itemStatsCategory = 0;
  _itemStatsFurniId = 0;
  _itemStatsProductCode = null;
  _totalItemsFound = 0;
  _ownOffersCategory = MarketPlaceOfferState.OPEN;
  _pendingOfferId = 0;
  _minPrice = 0;
  _maxPrice = 0;
  _searchString = "";
  _sortOrder = -1;
  _combineUniques = true;
  _marketplaceOfferSource = MarketplaceOfferSource.ALL;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._catalog = null;
      this._windowManager = null;
      this._roomEngine = null;
      this.disposeOffers(this._latestOffers);
      this._latestOffers = null;
      this.disposeOffers(this._latestOwnOffers);
      this._latestOwnOffers = null;
      this._confirmationDialog?.dispose();
      this._confirmationDialog = null;
      this._privateOffers?.dispose();
      this._privateOffers = null;
      this._visualization = null;
      this._itemStats = null;
      this._disposed = true;
    }
  }
  get windowManager() {
    return this._windowManager;
  }
  get localization() {
    return this._catalog?.localization ?? null;
  }
  registerVisualization(visualization = null) {
    if (visualization != null) {
      this._visualization = visualization;
    }
  }
  requestOffersByName(searchString, combineUniques = true) {
    this.requestOffers(-1, -1, searchString, -1, combineUniques);
  }
  requestOffersByPrice(minPrice, combineUniques = true) {
    this.requestOffers(minPrice, -1, "", -1, combineUniques);
  }
  requestOffers(
    minPrice,
    maxPrice,
    searchString,
    sortOrder,
    combineUniques = true,
    marketplaceOfferSource = MarketplaceOfferSource.ALL,
  ) {
    this._minPrice = minPrice;
    this._maxPrice = maxPrice;
    this._searchString = searchString;
    this._sortOrder = sortOrder;
    this._combineUniques = combineUniques;
    this._marketplaceOfferSource = marketplaceOfferSource;
    this._catalog?.getPublicMarketPlaceOffers(
      minPrice,
      maxPrice,
      searchString,
      sortOrder,
      combineUniques,
      marketplaceOfferSource,
    );
  }
  refreshOffers() {
    this.requestOffers(
      this._minPrice,
      this._maxPrice,
      this._searchString,
      this._sortOrder,
      this._combineUniques,
      this._marketplaceOfferSource,
    );
  }
  openPrivateOffers(container, direction, isEmbedded) {
    return this._catalog == null
      ? false
      : ((this._privateOffers ??= new PrivateMarketplaceOffersView(this._catalog, this)),
        this._privateOffers.open(container, direction, isEmbedded));
  }
  closePrivateOffers(container) {
    this._privateOffers?.close(container);
  }
  onPrivateOffers(direction, event) {
    if (event.parser instanceof PrivateMarketplaceOffersParser) {
      this._privateOffers?.setOffers(direction, event.parser.offers);
    }
  }
  onPrivateOfferBuyResult(event) {
    if (event.parser instanceof PrivateMarketplaceBuyOfferResultParser) {
      this._privateOffers?.onBuyResult(event.parser.result, event.parser.offerId);
    }
  }
  onPrivateOfferCancelResult(event) {
    if (event.parser instanceof PrivateMarketplaceCancelOffersResultParser) {
      this._privateOffers?.onCancelResult(event.parser.success, event.parser.offerIds);
    }
  }
  confirmBuy(offer, confirmCallback) {
    this.showConfirmation(this.CONFIRMATION_TYPE_BUY, offer, confirmCallback);
  }
  requestOwnItems(ownOffersCategory = MarketPlaceOfferState.OPEN) {
    this._ownOffersCategory = ownOffersCategory;
    this._catalog?.getOwnMarketPlaceOffers(ownOffersCategory);
  }
  requestItemStats(marketPlaceOfferData) {
    if (this._catalog == null || marketPlaceOfferData == null) return;
    if (marketPlaceOfferData.isNft) {
      this._itemStatsProductCode = marketPlaceOfferData.productCode;
      this._catalog.connection.send(new GetNftMarketplaceItemStatsComposer(this._itemStatsProductCode));
      return;
    }
    this._itemStatsProductCode = null;
    this._itemStatsFurniId = marketPlaceOfferData.furniId;
    this._itemStatsCategory = this.resolveStatsRequestCategory(marketPlaceOfferData);
    let posterName = null;
    if (this.isPosterItem(marketPlaceOfferData)) {
      posterName = marketPlaceOfferData.extraData;
    }
    this._catalog.getMarketplaceItemStats(this._itemStatsCategory, marketPlaceOfferData.furniId, posterName);
  }
  buyOffer(offerId) {
    if (this._latestOffers == null || this._catalog == null) return;
    let value = this._latestOffers.getValue(offerId) ?? null;
    if (value != null) {
      if (value.isNft) {
        if (this._catalog.getPurse().emeraldBalance < value.price) {
          this._catalog.showNotEnoughEmeraldsAlert();
          return;
        }
      } else if (this._catalog.getPurse().credits < value.price) {
        this._catalog.showNotEnoughCreditsAlert();
        return;
      }
      this.showConfirmation(this.CONFIRMATION_TYPE_BUY, value);
    }
  }
  redeemExpiredOffer(offerId) {
    this._catalog?.cancelMarketPlaceOffer(offerId);
  }
  recallAllOffers() {
    this._catalog?.cancelAllMarketPlaceOffers();
  }
  clearOwnHistory(pendingOfferId) {
    if (!(this._catalog == null || !MarketPlaceOfferState.isClearable(pendingOfferId))) {
      this._pendingOfferId = pendingOfferId;
      this._catalog.clearOwnMarketPlaceHistory(pendingOfferId);
    }
  }
  onOffers(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, MarketPlaceOffersParser);
    if (parser != null) {
      this.disposeOffers(this._latestOffers);
      this._latestOffers = new HabboMap();
      for (let offer of parser.offers) {
        let marketPlaceOfferData = new MarketPlaceOfferData(
          offer.offerId,
          offer.furniId,
          offer.furniType,
          offer.extraData,
          offer.stuffData,
          offer.price,
          offer.status,
          offer.averagePrice,
          offer.offerCount,
          offer.isUsable,
          offer.isUsed,
          offer.productCode,
          offer.nftFurniType,
        );
        marketPlaceOfferData.timeLeftMinutes = offer.timeLeftMinutes;
        this._latestOffers.add(offer.offerId, marketPlaceOfferData);
      }
      this._totalItemsFound = parser.totalItemsFound;
      this._visualization?.listUpdatedNotify();
    }
  }
  onOwnOffers(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, MarketPlaceOwnOffersParser);
    if (parser != null) {
      this.disposeOffers(this._latestOwnOffers);
      this._latestOwnOffers = new HabboMap();
      this._creditsWaiting = parser.creditsWaiting;
      for (let offer of parser.offers) {
        let marketPlaceOfferData = new MarketPlaceOfferData(
          offer.offerId,
          offer.furniId,
          offer.furniType,
          offer.extraData,
          offer.stuffData,
          offer.price,
          offer.status,
          offer.averagePrice,
          -1,
          false,
          false,
          offer.productCode,
          offer.nftFurniType,
        );
        marketPlaceOfferData.timeLeftMinutes = offer.timeLeftMinutes;
        marketPlaceOfferData.statusTime = offer.statusTime;
        this._latestOwnOffers.add(offer.offerId, marketPlaceOfferData);
      }
      this._visualization?.listUpdatedNotify();
    }
  }
  onBuyResult(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, MarketplaceBuyOfferResultParser);
    if (parser != null) {
      if (parser.result === 1) {
        this.refreshOffers();
        return;
      }
      if (parser.result === 2) {
        (this._latestOffers?.remove(parser.requestedOfferId) ?? null)?.dispose();
        this._visualization?.listUpdatedNotify();
        this._windowManager?.alert(
          "${catalog.marketplace.not_available_title}",
          "${catalog.marketplace.not_available_header}",
          0,
          (dialog, event) => {
            dialog.dispose();
          },
        );
        return;
      }
      if (parser.result === 3) {
        let value = this._latestOffers?.getValue(parser.requestedOfferId) ?? null;
        if (value != null) {
          value.offerId = parser.offerId;
          value.price = parser.newPrice;
          value.offerCount--;
          this._latestOffers?.add(parser.offerId, value);
        }
        this._latestOffers?.remove(parser.requestedOfferId);
        this.showConfirmation(this.CONFIRMATION_TYPE_PRICE_CHANGED, value);
        this._visualization?.listUpdatedNotify();
        return;
      }
      if (parser.result === 4) {
        this._windowManager?.alert(
          "${catalog.alert.notenough.title}",
          "${catalog.alert.notenough.credits.description}",
          0,
          (dialog, event) => {
            dialog.dispose();
          },
        );
      }
    }
  }
  onCancelResult(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, MarketplaceCancelOfferResultParser);
    if (parser != null) {
      if (parser.success) {
        (this._latestOwnOffers?.remove(parser.offerId) ?? null)?.dispose();
        this._visualization?.removeOfferIds([parser.offerId]);
        return;
      }
      this._windowManager?.alert(
        "${catalog.marketplace.operation_failed.topic}",
        "${catalog.marketplace.cancel_failed}",
        0,
        (dialog, event) => {
          dialog.dispose();
        },
      );
    }
  }
  onCancelAllResult(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, MarketplaceCancelAllOffersResultParser);
    if (parser != null) {
      if (parser.success) {
        let removedOfferIds = [];
        if (this._latestOwnOffers != null)
          for (let offerId of parser.offerIds ?? []) {
            let offer = this._latestOwnOffers.remove(offerId) ?? null;
            if (offer != null) {
              removedOfferIds.push(offerId);
              offer.dispose();
            }
          }
        this._visualization?.removeOfferIds(removedOfferIds);
        return;
      }
      this._windowManager?.alert(
        "${catalog.marketplace.operation_failed.topic}",
        "${shop.marketplace.recall.failed}",
        0,
        (dialog, event) => {
          dialog.dispose();
        },
      );
    }
  }
  onClearOwnHistoryResult(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, MarketplaceClearOwnHistoryResultParser);
    if (parser == null) return;
    let pendingOfferId = this._pendingOfferId;
    this._pendingOfferId = 0;
    if (parser.success) {
      if (pendingOfferId !== this._ownOffersCategory || this._latestOwnOffers == null) return;
      let keys = this._latestOwnOffers.getKeys() ?? [];
      for (let offerId of keys) (this._latestOwnOffers.remove(offerId) ?? null)?.dispose();
      this._visualization?.removeOfferIds(keys);
      return;
    }
    this._windowManager?.alert(
      "${catalog.marketplace.operation_failed.topic}",
      "${shop.marketplace.mark.as.seen.failed}",
      0,
      (dialog, event) => {
        dialog.dispose();
      },
    );
  }
  latestOffers() {
    return this._latestOffers;
  }
  latestOwnOffers() {
    return this._latestOwnOffers;
  }
  totalItemsFound() {
    return this._totalItemsFound;
  }
  get itemStats() {
    return this._itemStats;
  }
  set itemStats(itemStats) {
    if (itemStats == null) {
      this._itemStats = null;
      return;
    }
    if (!(itemStats.furniCategoryId !== this._itemStatsCategory || itemStats.furniTypeId !== this._itemStatsFurniId)) {
      this._itemStats = itemStats;
      this._visualization?.updateStats();
    }
  }
  onNftBuyOfferResult(event) {
    if (!(event instanceof NftMarketplaceBuyOfferResultEvent)) return;
    let parser = ClassUtils.getParserAs(event, NftMarketplaceBuyOfferResultParser);
    if (parser != null) {
      if (parser.result === "SUCCESS") {
        this.refreshOffers();
      } else {
        if (parser.result === "NOT_ENOUGH_EMERALDS") {
          this._catalog.showNotEnoughEmeraldsAlert();
        } else {
          this._windowManager?.alert(
            "${catalog.marketplace.operation_failed.topic}",
            "${catalog.marketplace.nft_purchase_failed}",
            0,
            (dialog, event) => dialog.dispose(),
          );
        }
      }
    }
  }
  setNftItemStats(itemStats) {
    if (!(itemStats == null || this._itemStatsProductCode == null)) {
      this._itemStats = itemStats;
      this._visualization?.updateStats();
    }
  }
  get creditsWaiting() {
    return this._creditsWaiting;
  }
  get ownOffersCategory() {
    return this._ownOffersCategory;
  }
  get averagePricePeriod() {
    return this._averagePricePeriod;
  }
  set averagePricePeriod(averagePricePeriod) {
    this._averagePricePeriod = averagePricePeriod;
  }
  resolveStatsRequestCategory(marketPlaceOfferData) {
    return marketPlaceOfferData.isUniqueLimitedItem
      ? GetMarketplaceItemStatsComposer.CATEGORY_UNIQUE_LIMITED
      : marketPlaceOfferData.furniType === MarketPlaceOfferData.TYPE_WALL
        ? GetMarketplaceItemStatsComposer.FURNITYPE_WALL
        : GetMarketplaceItemStatsComposer.FURNITYPE_STUFF;
  }
  getNameLocalizationKey(marketPlaceOfferData) {
    return marketPlaceOfferData == null
      ? ""
      : this.isPosterItem(marketPlaceOfferData)
        ? `poster_${marketPlaceOfferData.extraData}_name`
        : (marketPlaceOfferData.isNft ? marketPlaceOfferData.nftFurniType : marketPlaceOfferData.furniType) ===
            MarketPlaceOfferData.TYPE_FLOOR
          ? `roomItem.name.${marketPlaceOfferData.furniId}`
          : (marketPlaceOfferData.isNft ? marketPlaceOfferData.nftFurniType : marketPlaceOfferData.furniType) ===
              MarketPlaceOfferData.TYPE_WALL
            ? `wallItem.name.${marketPlaceOfferData.furniId}`
            : "";
  }
  getDescriptionLocalizationKey(marketPlaceOfferData) {
    return marketPlaceOfferData == null
      ? ""
      : this.isPosterItem(marketPlaceOfferData)
        ? `poster_${marketPlaceOfferData.extraData}_desc`
        : (marketPlaceOfferData.isNft ? marketPlaceOfferData.nftFurniType : marketPlaceOfferData.furniType) ===
            MarketPlaceOfferData.TYPE_FLOOR
          ? `roomItem.desc.${marketPlaceOfferData.furniId}`
          : (marketPlaceOfferData.isNft ? marketPlaceOfferData.nftFurniType : marketPlaceOfferData.furniType) ===
              MarketPlaceOfferData.TYPE_WALL
            ? `wallItem.desc.${marketPlaceOfferData.furniId}`
            : "";
  }
  isAccountSafetyLocked() {
    return this._catalog?.sessionDataManager?.isAccountSafetyLocked() ?? false;
  }
  getConfiguration() {
    this._catalog?.connection?.send(new GetMarketplaceConfigurationMessageComposer());
  }
  showConfirmation(type, offer, confirmCallback) {
    if (!(offer == null || this._catalog == null)) {
      if (this._confirmationDialog == null) {
        this._confirmationDialog = new MarketplaceConfirmationDialog(this, this._catalog, this._roomEngine);
      }
      this._confirmationDialog.showConfirmation(type, offer, confirmCallback);
    }
  }
  disposeOffers(map) {
    if (map != null) {
      for (let offerId of map.getKeys()) map.getValue(offerId)?.dispose();
      map.dispose();
    }
  }
  isPosterItem(marketPlaceOfferData) {
    return marketPlaceOfferData.furniType !== MarketPlaceOfferData.TYPE_WALL || marketPlaceOfferData.extraData == null
      ? false
      : (this._catalog?.getFurnitureData(marketPlaceOfferData.furniId, ProductTypeEnum.PRODUCT_TYPE_ITEM) ?? null)
          ?.className === MarketPlaceLogic.TYPE_POSTER;
  }
};
