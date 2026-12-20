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
  requestOffersByName(e, t = true) {
    this.requestOffers(-1, -1, e, -1, t);
  }
  requestOffersByPrice(e, t = true) {
    this.requestOffers(e, -1, "", -1, t);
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
  openPrivateOffers(e, t, r) {
    return this._catalog == null
      ? false
      : ((this._privateOffers ??= new PrivateMarketplaceOffersView(this._catalog, this)),
        this._privateOffers.open(e, t, r));
  }
  closePrivateOffers(e) {
    this._privateOffers?.close(e);
  }
  onPrivateOffers(e, t) {
    if (t.parser instanceof PrivateMarketplaceOffersParser) {
      this._privateOffers?.setOffers(e, t.parser.offers);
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
  confirmBuy(e, t) {
    this.showConfirmation(this.CONFIRMATION_TYPE_BUY, e, t);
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
    let t = null;
    if (this.isPosterItem(marketPlaceOfferData)) {
      t = marketPlaceOfferData.extraData;
    }
    this._catalog.getMarketplaceItemStats(this._itemStatsCategory, marketPlaceOfferData.furniId, t);
  }
  buyOffer(e) {
    if (this._latestOffers == null || this._catalog == null) return;
    let value = this._latestOffers.getValue(e) ?? null;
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
  redeemExpiredOffer(e) {
    this._catalog?.cancelMarketPlaceOffer(e);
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
    let t = ClassUtils.getParserAs(messageEvent, MarketPlaceOffersParser);
    if (t != null) {
      this.disposeOffers(this._latestOffers);
      this._latestOffers = new HabboMap();
      for (let r of t.offers) {
        let marketPlaceOfferData = new MarketPlaceOfferData(
          r.offerId,
          r.furniId,
          r.furniType,
          r.extraData,
          r.stuffData,
          r.price,
          r.status,
          r.averagePrice,
          r.offerCount,
          r.isUsable,
          r.isUsed,
          r.productCode,
          r.nftFurniType,
        );
        marketPlaceOfferData.timeLeftMinutes = r.timeLeftMinutes;
        this._latestOffers.add(r.offerId, marketPlaceOfferData);
      }
      this._totalItemsFound = t.totalItemsFound;
      this._visualization?.listUpdatedNotify();
    }
  }
  onOwnOffers(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, MarketPlaceOwnOffersParser);
    if (t != null) {
      this.disposeOffers(this._latestOwnOffers);
      this._latestOwnOffers = new HabboMap();
      this._creditsWaiting = t.creditsWaiting;
      for (let r of t.offers) {
        let marketPlaceOfferData = new MarketPlaceOfferData(
          r.offerId,
          r.furniId,
          r.furniType,
          r.extraData,
          r.stuffData,
          r.price,
          r.status,
          r.averagePrice,
          -1,
          false,
          false,
          r.productCode,
          r.nftFurniType,
        );
        marketPlaceOfferData.timeLeftMinutes = r.timeLeftMinutes;
        marketPlaceOfferData.statusTime = r.statusTime;
        this._latestOwnOffers.add(r.offerId, marketPlaceOfferData);
      }
      this._visualization?.listUpdatedNotify();
    }
  }
  onBuyResult(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, MarketplaceBuyOfferResultParser);
    if (t != null) {
      if (t.result === 1) {
        this.refreshOffers();
        return;
      }
      if (t.result === 2) {
        (this._latestOffers?.remove(t.requestedOfferId) ?? null)?.dispose();
        this._visualization?.listUpdatedNotify();
        this._windowManager?.alert(
          "${catalog.marketplace.not_available_title}",
          "${catalog.marketplace.not_available_header}",
          0,
          (a, s) => {
            a.dispose();
          },
        );
        return;
      }
      if (t.result === 3) {
        let value = this._latestOffers?.getValue(t.requestedOfferId) ?? null;
        if (value != null) {
          value.offerId = t.offerId;
          value.price = t.newPrice;
          value.offerCount--;
          this._latestOffers?.add(t.offerId, value);
        }
        this._latestOffers?.remove(t.requestedOfferId);
        this.showConfirmation(this.CONFIRMATION_TYPE_PRICE_CHANGED, value);
        this._visualization?.listUpdatedNotify();
        return;
      }
      if (t.result === 4) {
        this._windowManager?.alert(
          "${catalog.alert.notenough.title}",
          "${catalog.alert.notenough.credits.description}",
          0,
          (r, a) => {
            r.dispose();
          },
        );
      }
    }
  }
  onCancelResult(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, MarketplaceCancelOfferResultParser);
    if (t != null) {
      if (t.success) {
        (this._latestOwnOffers?.remove(t.offerId) ?? null)?.dispose();
        this._visualization?.removeOfferIds([t.offerId]);
        return;
      }
      this._windowManager?.alert(
        "${catalog.marketplace.operation_failed.topic}",
        "${catalog.marketplace.cancel_failed}",
        0,
        (r, a) => {
          r.dispose();
        },
      );
    }
  }
  onCancelAllResult(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, MarketplaceCancelAllOffersResultParser);
    if (t != null) {
      if (t.success) {
        let r = [];
        if (this._latestOwnOffers != null)
          for (let a of t.offerIds ?? []) {
            let s = this._latestOwnOffers.remove(a) ?? null;
            if (s != null) {
              r.push(a);
              s.dispose();
            }
          }
        this._visualization?.removeOfferIds(r);
        return;
      }
      this._windowManager?.alert(
        "${catalog.marketplace.operation_failed.topic}",
        "${shop.marketplace.recall.failed}",
        0,
        (r, a) => {
          r.dispose();
        },
      );
    }
  }
  onClearOwnHistoryResult(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, MarketplaceClearOwnHistoryResultParser);
    if (t == null) return;
    let pendingOfferId = this._pendingOfferId;
    this._pendingOfferId = 0;
    if (t.success) {
      if (pendingOfferId !== this._ownOffersCategory || this._latestOwnOffers == null) return;
      let keys = this._latestOwnOffers.getKeys() ?? [];
      for (let s of keys) (this._latestOwnOffers.remove(s) ?? null)?.dispose();
      this._visualization?.removeOfferIds(keys);
      return;
    }
    this._windowManager?.alert(
      "${catalog.marketplace.operation_failed.topic}",
      "${shop.marketplace.mark.as.seen.failed}",
      0,
      (a, s) => {
        a.dispose();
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
    let t = ClassUtils.getParserAs(event, NftMarketplaceBuyOfferResultParser);
    if (t != null) {
      if (t.result === "SUCCESS") {
        this.refreshOffers();
      } else {
        if (t.result === "NOT_ENOUGH_EMERALDS") {
          this._catalog.showNotEnoughEmeraldsAlert();
        } else {
          this._windowManager?.alert(
            "${catalog.marketplace.operation_failed.topic}",
            "${catalog.marketplace.nft_purchase_failed}",
            0,
            (r, a) => r.dispose(),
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
  showConfirmation(e, t, r) {
    if (!(t == null || this._catalog == null)) {
      if (this._confirmationDialog == null) {
        this._confirmationDialog = new MarketplaceConfirmationDialog(this, this._catalog, this._roomEngine);
      }
      this._confirmationDialog.showConfirmation(e, t, r);
    }
  }
  disposeOffers(map) {
    if (map != null) {
      for (let t of map.getKeys()) map.getValue(t)?.dispose();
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
