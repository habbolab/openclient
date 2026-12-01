var MarketPlaceLogic = class MarketPlaceLogic {
  constructor(e, t, r) {
    this._catalog = e;
    this._windowManager = t;
    this._roomEngine = r;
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
  registerVisualization(e = null) {
    if (e != null) {
      this._visualization = e;
    }
  }
  requestOffersByName(e, t = true) {
    this.requestOffers(-1, -1, e, -1, t);
  }
  requestOffersByPrice(e, t = true) {
    this.requestOffers(e, -1, "", -1, t);
  }
  requestOffers(e, t, r, a, s = true, o = MarketplaceOfferSource.ALL) {
    this._minPrice = e;
    this._maxPrice = t;
    this._searchString = r;
    this._sortOrder = a;
    this._combineUniques = s;
    this._marketplaceOfferSource = o;
    this._catalog?.getPublicMarketPlaceOffers(e, t, r, a, s, o);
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
  onPrivateOfferBuyResult(e) {
    if (e.parser instanceof PrivateMarketplaceBuyOfferResultParser) {
      this._privateOffers?.onBuyResult(e.parser.result, e.parser.offerId);
    }
  }
  onPrivateOfferCancelResult(e) {
    if (e.parser instanceof PrivateMarketplaceCancelOffersResultParser) {
      this._privateOffers?.onCancelResult(e.parser.success, e.parser.offerIds);
    }
  }
  confirmBuy(e, t) {
    this.showConfirmation(this.CONFIRMATION_TYPE_BUY, e, t);
  }
  requestOwnItems(e = MarketPlaceOfferState.OPEN) {
    this._ownOffersCategory = e;
    this._catalog?.getOwnMarketPlaceOffers(e);
  }
  requestItemStats(e) {
    if (this._catalog == null || e == null) return;
    if (e.isNft) {
      this._itemStatsProductCode = e.productCode;
      this._catalog.connection.send(new GetNftMarketplaceItemStatsComposer(this._itemStatsProductCode));
      return;
    }
    this._itemStatsProductCode = null;
    this._itemStatsFurniId = e.furniId;
    this._itemStatsCategory = this.resolveStatsRequestCategory(e);
    let t = null;
    if (this.isPosterItem(e)) {
      t = e.extraData;
    }
    this._catalog.getMarketplaceItemStats(this._itemStatsCategory, e.furniId, t);
  }
  buyOffer(e) {
    if (this._latestOffers == null || this._catalog == null) return;
    let t = this._latestOffers.getValue(e) ?? null;
    if (t != null) {
      if (t.isNft) {
        if (this._catalog.getPurse().emeraldBalance < t.price) {
          this._catalog.showNotEnoughEmeraldsAlert();
          return;
        }
      } else if (this._catalog.getPurse().credits < t.price) {
        this._catalog.showNotEnoughCreditsAlert();
        return;
      }
      this.showConfirmation(this.CONFIRMATION_TYPE_BUY, t);
    }
  }
  redeemExpiredOffer(e) {
    this._catalog?.cancelMarketPlaceOffer(e);
  }
  recallAllOffers() {
    this._catalog?.cancelAllMarketPlaceOffers();
  }
  clearOwnHistory(e) {
    if (!(this._catalog == null || !MarketPlaceOfferState.isClearable(e))) {
      this._pendingOfferId = e;
      this._catalog.clearOwnMarketPlaceHistory(e);
    }
  }
  onOffers(e) {
    let t = ClassUtils.getParserAs(e, MarketPlaceOffersParser);
    if (t != null) {
      this.disposeOffers(this._latestOffers);
      this._latestOffers = new HabboMap();
      for (let r of t.offers) {
        let a = new MarketPlaceOfferData(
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
        a.timeLeftMinutes = r.timeLeftMinutes;
        this._latestOffers.add(r.offerId, a);
      }
      this._totalItemsFound = t.totalItemsFound;
      this._visualization?.listUpdatedNotify();
    }
  }
  onOwnOffers(e) {
    let t = ClassUtils.getParserAs(e, MarketPlaceOwnOffersParser);
    if (t != null) {
      this.disposeOffers(this._latestOwnOffers);
      this._latestOwnOffers = new HabboMap();
      this._creditsWaiting = t.creditsWaiting;
      for (let r of t.offers) {
        let a = new MarketPlaceOfferData(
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
        a.timeLeftMinutes = r.timeLeftMinutes;
        a.statusTime = r.statusTime;
        this._latestOwnOffers.add(r.offerId, a);
      }
      this._visualization?.listUpdatedNotify();
    }
  }
  onBuyResult(e) {
    let t = ClassUtils.getParserAs(e, MarketplaceBuyOfferResultParser);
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
        let r = this._latestOffers?.getValue(t.requestedOfferId) ?? null;
        if (r != null) {
          r.offerId = t.offerId;
          r.price = t.newPrice;
          r.offerCount--;
          this._latestOffers?.add(t.offerId, r);
        }
        this._latestOffers?.remove(t.requestedOfferId);
        this.showConfirmation(this.CONFIRMATION_TYPE_PRICE_CHANGED, r);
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
  onCancelResult(e) {
    let t = ClassUtils.getParserAs(e, MarketplaceCancelOfferResultParser);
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
  onCancelAllResult(e) {
    let t = ClassUtils.getParserAs(e, MarketplaceCancelAllOffersResultParser);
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
  onClearOwnHistoryResult(e) {
    let t = ClassUtils.getParserAs(e, MarketplaceClearOwnHistoryResultParser);
    if (t == null) return;
    let r = this._pendingOfferId;
    this._pendingOfferId = 0;
    if (t.success) {
      if (r !== this._ownOffersCategory || this._latestOwnOffers == null) return;
      let a = this._latestOwnOffers.getKeys() ?? [];
      for (let s of a) (this._latestOwnOffers.remove(s) ?? null)?.dispose();
      this._visualization?.removeOfferIds(a);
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
  set itemStats(e) {
    if (e == null) {
      this._itemStats = null;
      return;
    }
    if (!(e.furniCategoryId !== this._itemStatsCategory || e.furniTypeId !== this._itemStatsFurniId)) {
      this._itemStats = e;
      this._visualization?.updateStats();
    }
  }
  onNftBuyOfferResult(e) {
    if (!(e instanceof NftMarketplaceBuyOfferResultEvent)) return;
    let t = ClassUtils.getParserAs(e, NftMarketplaceBuyOfferResultParser);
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
  setNftItemStats(e) {
    if (!(e == null || this._itemStatsProductCode == null)) {
      this._itemStats = e;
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
  set averagePricePeriod(e) {
    this._averagePricePeriod = e;
  }
  resolveStatsRequestCategory(e) {
    return e.isUniqueLimitedItem
      ? GetMarketplaceItemStatsComposer.CATEGORY_UNIQUE_LIMITED
      : e.furniType === MarketPlaceOfferData.TYPE_WALL
        ? GetMarketplaceItemStatsComposer.FURNITYPE_WALL
        : GetMarketplaceItemStatsComposer.FURNITYPE_STUFF;
  }
  getNameLocalizationKey(e) {
    return e == null
      ? ""
      : this.isPosterItem(e)
        ? `poster_${e.extraData}_name`
        : (e.isNft ? e.nftFurniType : e.furniType) === MarketPlaceOfferData.TYPE_FLOOR
          ? `roomItem.name.${e.furniId}`
          : (e.isNft ? e.nftFurniType : e.furniType) === MarketPlaceOfferData.TYPE_WALL
            ? `wallItem.name.${e.furniId}`
            : "";
  }
  getDescriptionLocalizationKey(e) {
    return e == null
      ? ""
      : this.isPosterItem(e)
        ? `poster_${e.extraData}_desc`
        : (e.isNft ? e.nftFurniType : e.furniType) === MarketPlaceOfferData.TYPE_FLOOR
          ? `roomItem.desc.${e.furniId}`
          : (e.isNft ? e.nftFurniType : e.furniType) === MarketPlaceOfferData.TYPE_WALL
            ? `wallItem.desc.${e.furniId}`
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
  disposeOffers(e) {
    if (e != null) {
      for (let t of e.getKeys()) e.getValue(t)?.dispose();
      e.dispose();
    }
  }
  isPosterItem(e) {
    return e.furniType !== MarketPlaceOfferData.TYPE_WALL || e.extraData == null
      ? false
      : (this._catalog?.getFurnitureData(e.furniId, ProductTypeEnum.PRODUCT_TYPE_ITEM) ?? null)?.className ===
          MarketPlaceLogic.TYPE_POSTER;
  }
};
