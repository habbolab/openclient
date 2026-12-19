var HabboCatalog = class HabboCatalog extends Component {
  static {
    __name(this, "HabboCatalog");
  }
  static GET_SNOWWAR_TOKENS = "GET_SNOWWAR_TOKENS";
  static GET_SNOWWAR_TOKENS2 = "GET_SNOWWAR_TOKENS2";
  static GET_SNOWWAR_TOKENS3 = "GET_SNOWWAR_TOKENS3";
  static DESKTOP_WINDOW_LAYER = 1;
  static DEFAULT_WINDOW_LOCATION = new FlashPoint(100, 20);
  static DEFAULT_VIEW_LOCATION_LARGE = new FlashPoint(100, 5);
  static MAX_SEARCH_RESULTS_LENGTH = 400;
  static NO_KNOWN_OFFER = -1;
  static SEARCH_PRODUCT_CODE_OVERRIDES = {};
  constructor(e, t = 0, r = null) {
    super(e, t, r);
    this.initFields();
    this._utils = new HabboCatalogUtils(this);
    this._videoOffers = new VideoOfferManager(this);
    this._collectorHub = {
      getProductName: __name((a) => this.getProductData(a.itemTypeId)?.name ?? a.itemTypeId, "getProductName"),
      getProductType: __name((a) => a.itemTypeId, "getProductType"),
      itemAddedToInventory: __name((a, s, o) => {}, "itemAddedToInventory"),
      itemRemovedFromInventory: __name((a, s, o) => {}, "itemRemovedFromInventory"),
    };
    this._earnings = new EarningsController(e, 0, r);
    this._clubCenter = new HabboClubCenter(e, 0, r);
    this._collectiblesController = new CollectiblesController(e, 0, r);
    this._specialItemsController = new SpecialItemsController(e, 0, r);
    this._collectorHub = this._collectiblesController;
    e.attachComponent?.(this._clubCenter, [new IIDHabboClubCenter()]);
    e.attachComponent?.(this._earnings, [new IIDVaultController()]);
    e.attachComponent?.(this._collectiblesController, [new IIDCollectiblesController()]);
    this._habbiconController = new HabbiconController(e, 0, r);
    e.attachComponent?.(this._habbiconController, [new IIDHabbiconController()]);
    e.attachComponent?.(this._specialItemsController, [new IIDSpecialItemsController()]);
    e.attachComponent(new CursedDragonAdoptionController(e, 0, r), [new IIDCursedDragonAdoptionController()]);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communication = e;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localization = e;
      }),
      new ComponentDependency(
        new IIDHabboNavigator(),
        (e) => {
          this._navigator = e;
        },
        false,
      ),
      // patch 014-catalog-find-groups-new-navigator
      new ComponentDependency(
        new IIDHabboNewNavigator(),
        (e) => {
          this._ocNewNavigator = e;
        },
        false,
      ),
      // end patch 014-catalog-find-groups-new-navigator
      new ComponentDependency(
        new IIDSessionDataManager(),
        (e) => {
          this._sessionDataManager = e;
        },
        true,
        [{ type: SessionDataEvent._rdafd2ce947d42d, callback: this._rf895dd3dc85e72.bind(this) }],
      ),
      new ComponentDependency(
        new IIDRoomEngine(),
        (e) => {
          this._roomEngine = e;
        },
        false,
        [
          { type: RoomEngineObjectEvent.PLACED, callback: __name((e) => this.onObjectPlacedInRoom(e), "callback") },
          {
            type: RoomEngineObjectEvent.PLACED_ON_USER,
            callback: __name((e) => this.onObjectPlaceOnUser(e), "callback"),
          },
        ],
      ),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (e) => {
          this._toolbar = e;
        },
        false,
        [{ type: HabboToolbarEvent.TOOLBAR_CLICK, callback: __name((e) => this.onHabboToolbarEvent(e), "callback") }],
      ),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (e) => {
          this._avatarRenderManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboFreeFlowChat(),
        (e) => {
          this._freeFlowChat = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboFriendList(),
        (e) => {
          this._friendList = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboInventory(),
        (e) => {
          this._inventory = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboQuestEngine(),
        (e) => {
          this._questEngine = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (e) => {
          this._roomSessionManager = e;
        },
        false,
        [
          { type: RoomSessionEvent.STARTED, callback: __name((e) => this.onRoomSessionEvent(e), "callback") },
          { type: RoomSessionEvent.ENDED, callback: __name((e) => this.onRoomSessionEvent(e), "callback") },
        ],
      ),
      new ComponentDependency(
        new IIDHabboNotifications(),
        (e) => {
          this._notifications = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboSoundManager(),
        (e) => {
          this._soundManager = e;
        },
        false,
      ),
    ]);
  }
  initComponent() {
    this.initFields();
    this.context.addLinkEventTracker(this);
    this.registerMessageEvents();
    this._newItemsNotificationEnabled = this.isNewItemsNotificationEnabled();
    this._productsReady = this._sessionDataManager?.loadProductData(this) ?? false;
    this._furnitureData = this._sessionDataManager?.getFurniData(this) ?? null;
    this.initCatalog();
    this.createRecycler();
    this._offerController = new OfferController(this);
    this._currentRoomSession ??= this._roomSessionManager?.getSession(this._roomEngine?.activeRoomId ?? 0) ?? null;
    this._privateRoomSessionActive = this._currentRoomSession?.isPrivateRoom ?? false;
    this._clubBuyController = new ClubBuyController(this);
    this._clubExtendController = new ClubExtendController(this);
    this._clubGiftController = new ClubGiftController(this);
    this._groupMembershipsController = new GuildMembershipsController(this);
    this.send(new GetGiftWrappingConfigurationComposer());
    this.initBundleDiscounts();
  }
  dispose() {
    if (!this.disposed) {
      this.context.removeLinkEventTracker(this);
      if (this._communication != null)
        for (let e of this._messageEvents) this._communication.removeHabboConnectionMessageEvent(e);
      this.reset(true);
      this._confirmationDialog?.dispose();
      this._confirmationDialog = null;
      this._rentConfirmationWindow?.dispose();
      this._rentConfirmationWindow = null;
      this._clubBuyController?.dispose();
      this._clubExtendController?.dispose();
      this._clubGiftController?.dispose();
      this._groupMembershipsController?.dispose();
      this._marketPlace?.dispose();
      this._recycler?.dispose();
      this._offerController?.dispose();
      this._recycler = null;
      this._specialItemsController = null;
      this._collectiblesController = null;
      this._offerController = null;
      this._videoOffers.dispose();
      this._utils.dispose();
      this.removeUpdateReceiver(this);
      if (this._keyUpSearchTimer != null) {
        this._keyUpSearchTimer.stop();
        this._keyUpSearchTimer.removeEventListener(TimerEvent.TIMER, this.onKeyUpSearchTimer);
        this._keyUpSearchTimer = null;
      }
      this._roomPreviewer?.dispose();
      this._roomPreviewer = null;
      this.resetPlacedOfferData();
      this._mainContainer = null;
      this._sessionDataManager?.removeFurniDataListener(this);
      this._communication = null;
      this._windowManager = null;
      this._localization = null;
      this._navigator = null;
      this._sessionDataManager = null;
      this._roomEngine = null;
      this._toolbar = null;
      this._avatarRenderManager = null;
      this._freeFlowChat = null;
      this._inventory = null;
      this._questEngine = null;
      this._notifications = null;
      this._roomSessionManager = null;
      this._currentRoomSession = null;
      this._soundManager = null;
      super.dispose();
    }
  }
  get linkPattern() {
    return "catalog/";
  }
  get connection() {
    return this._communication?.connection ?? null;
  }
  get giftReceiver() {
    return this._giftReceiver;
  }
  set giftReceiver(e) {
    this._giftReceiver = e;
  }
  get avatarRenderManager_() {
    return this._avatarRenderManager;
  }
  get bundleDiscountEnabled() {
    return this._catalogType !== CatalogType.BUILDER;
  }
  get bundleDiscountFlatPriceSteps() {
    return this._utils.bundleDiscountFlatPriceSteps;
  }
  get bundleDiscountRuleset() {
    return this._bundleDiscountRuleset;
  }
  get catalogType() {
    return this._catalogType;
  }
  get currentCatalogNavigator() {
    return this.getCatalogNavigator(this._catalogType);
  }
  get freeFlowChat() {
    return this._freeFlowChat;
  }
  get frontPageItems() {
    return this.__frontPageItems;
  }
  get imageGalleryHost() {
    return this.getProperty("image.library.catalogue.url");
  }
  get inventory() {
    return this._inventory;
  }
  get localization() {
    return this._localization;
  }
  get mainContainer() {
    return this._mainContainer;
  }
  get marketPlace() {
    return this._marketPlace;
  }
  getMarketPlace() {
    return this._marketPlace;
  }
  get multiplePurchaseEnabled() {
    return this.getBoolean("catalog.multiple.purchase.enabled") && this._catalogType !== CatalogType.BUILDER;
  }
  get navigator() {
    // patch 014-catalog-find-groups-new-navigator
    return this._ocNewNavigator?.legacyNavigator ?? this._navigator;
    // end patch 014-catalog-find-groups-new-navigator
  }
  get privateRoomSessionActive() {
    return this._privateRoomSessionActive;
  }
  get roomAdPurchaseData() {
    return this._roomAdPurchaseData;
  }
  set roomAdPurchaseData(e) {
    this._roomAdPurchaseData = e;
  }
  get questEngine() {
    return this._questEngine;
  }
  get roomEngine() {
    return this._roomEngine;
  }
  get roomPreviewer() {
    this.initializeRoomPreviewer();
    return this._roomPreviewer;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get friendList() {
    return this._friendList;
  }
  get giftWrappingConfiguration() {
    return this._giftWrappingConfiguration;
  }
  get notifications() {
    return this._notifications;
  }
  get newAdditionsPageOpenDisabled() {
    return this.getBoolean("catalog.new.additions.page.open.disabled");
  }
  initFields() {
    this._communication ??= null;
    this._windowManager ??= null;
    this._localization ??= null;
    this._navigator ??= null;
    this._sessionDataManager ??= null;
    this._roomEngine ??= null;
    this._toolbar ??= null;
    this._avatarRenderManager ??= null;
    this._freeFlowChat ??= null;
    this._friendList ??= null;
    this._inventory ??= null;
    this._questEngine ??= null;
    this._notifications ??= null;
    this._roomSessionManager ??= null;
    this._currentRoomSession ??= null;
    this._soundManager ??= null;
    this._firstBalanceCredits ??= true;
    this._catalogType ??= CatalogType.NORMAL;
    this._storedWindowPosition ??= HabboCatalog.DEFAULT_VIEW_LOCATION_LARGE.clone();
    this._syncingWindowPositions ??= false;
    this._pendingToggleType ??= null;
    this._pendingToggleForceOpen ??= false;
    this._pendingToggleShowFrontPage ??= true;
    this._catalogViewer ??= null;
    this._catalogNavigators ??= new Map();
    this._catalogStates ??= null;
    this._mainContainer ??= null;
    this._catalogRequestedPage ??= new RequestedPage();
    this._purse ??= new Purse();
    this._messageEvents ??= [];
    this._giftReceiver ??= null;
    this._giftWrappingConfiguration ??= null;
    this._clubBuyController ??= null;
    this._clubExtendController ??= null;
    this._clubGiftController ??= null;
    this._groupMembershipsController ??= null;
    this._marketPlace ??= null;
    this._offerCenter ??= null;
    this._confirmationDialog ??= null;
    this._rentConfirmationWindow ??= null;
    this._recycler ??= null;
    this._specialItemsController ??= null;
    this._offerController ??= null;
    this._roomAdPurchaseData ??= null;
    this._roomPreviewer ??= null;
    this._offerInFurniPlacing ??= null;
    this._offerPlacingCallbackReceiver ??= null;
    this._placedObjectPurchaseData ??= null;
    this._newAdditionsAvailable ??= false;
    this._newItemsNotificationEnabled ??= false;
    this._furnitureData ??= null;
    this._furniDataRefreshNeeded ??= false;
    this._initialized ??= false;
    this._productsReady ??= false;
    this._isPlacingFurni ??= false;
    this._keyUpSearchTimer ??= null;
    this._searchEntries ??= [];
    this._searchEntriesDirty ??= true;
    this._furniSearchIndex ??= null;
    this._lastCatalogSearchTime ??= 0;
    this._privateRoomSessionActive ??= false;
    this._purchaseWillBeGift ??= false;
    this._doNotCloseAfterVipPurchase ??= false;
    this._vipPurchaseReturnPage ??= null;
    this._snowWarTokensOffer ??= null;
    this._snowWarTokensOffer2 ??= null;
    this._snowWarTokensOffer3 ??= null;
    this._bundleDiscountRuleset ??= null;
    this.__frontPageItems ??= null;
    this._keepPlacingAfterPurchase ??= false;
    this._builderFurniCount ??= -1;
    this._builderFurniLimit ??= 0;
    this._builderMaxFurniLimit ??= 0;
    this._builderSecondsLeft ??= 0;
    this._builderSecondsLeftWithGrace ??= 0;
    this._builderMembershipUpdateTime ??= 0;
    this._builderMembershipDisplayUpdateTime ??= 0;
    this._isBuilderMember ??= false;
    this._isBuilderInGrace ??= false;
    this._sellablePetPalettes ??= new HabboMap();
    this._collectiblesController ??= null;
  }
  get toolbar() {
    return this._toolbar;
  }
  get tradingActive() {
    return this._inventory?.tradingActive ?? false;
  }
  get builderFurniLimit() {
    return this._builderFurniLimit;
  }
  get builderFurniCount() {
    return this._builderFurniCount;
  }
  get builderMaxFurniLimit() {
    return this._builderMaxFurniLimit;
  }
  get builderSecondsLeft() {
    return this._builderSecondsLeft - (getTimer() - this._builderMembershipUpdateTime) / 1e3;
  }
  get builderSecondsLeftWithGrace() {
    return this._builderSecondsLeftWithGrace - (getTimer() - this._builderMembershipUpdateTime) / 1e3;
  }
  get utils() {
    return this._utils;
  }
  get videoOffers() {
    return this._videoOffers;
  }
  get earnings() {
    return this._earnings;
  }
  get collectorHub() {
    return this._collectorHub;
  }
  get currentPage() {
    return this._catalogViewer?.currentPage ?? null;
  }
  get soundManager() {
    return this._soundManager;
  }
  get groupMembershipsController() {
    return this._groupMembershipsController;
  }
  get clubGiftController() {
    return this._clubGiftController;
  }
  get windowManager() {
    if (this._windowManager == null) throw new Error("HabboCatalog windowManager is not available.");
    return this._windowManager;
  }
  getPurse() {
    return this._purse;
  }
  getRecycler() {
    return this._recycler;
  }
  getOfferCenter(e) {
    if (this._offerCenter == null) {
      this._offerCenter = new OfferCenter(this.windowManager, this.assets, this);
    }
    this._offerCenter.offerExtension = e;
    return this._offerCenter;
  }
  getActivityPointName(e) {
    let t = this.getProperty(`activitypoint.name.${e}`);
    return this._localization?.getLocalization(t, t) ?? t;
  }
  openCreditsHabblet() {
    HabboWebTools.openWebPageAndMinimizeClient(this.getProperty("web.shop.relativeUrl"));
  }
  openClubCenter() {
    this.context.createLinkEvent("habboUI/open/hccenter");
  }
  showVipBenefits() {
    this._utils.showVipBenefits();
  }
  openVault() {
    this.context.createLinkEvent("habboUI/open/vault");
  }
  openCatalog() {
    this.toggleCatalog(CatalogType.NORMAL, true);
  }
  openCatalogPage(e, t = null) {
    let r = t ?? CatalogType.NORMAL;
    this.toggleCatalog(r, true, false);
    let a = this.ensureCatalogState(r);
    if (!this._initialized || a.catalogNavigator == null || !a.catalogNavigator.initialized) {
      a._requestedPage.requestByName = e;
      return;
    }
    a.catalogNavigator.openPage(e);
  }
  openRoomAdsExtendPage(e, t, r, a, s, o) {
    let d = this.getCatalogState(CatalogType.NORMAL)?.lastPageRequestId ?? -1;
    let c = this._roomEngine?.activeRoomId ?? 0;
    let f = new RoomAdPurchaseData();
    f.name = t;
    f.extended = true;
    f.extendedFlatId = c;
    f.description = r;
    f.flatId = c;
    f.roomName = a;
    f.expirationTime = s;
    f.categoryId = o;
    this._roomAdPurchaseData = f;
    this.openCatalogPage(e);
    if (this.currentCatalogNavigator?.getNodeByName(e)?.pageId === d) {
      this.getRoomAdsPurchaseInfo();
    }
  }
  openCatalogPageById(e, t, r = null) {
    let a = r ?? CatalogType.NORMAL;
    let s = this.getCatalogState(a);
    if (this._initialized && s?.catalogNavigator?.initialized) {
      this.toggleCatalog(a, true, false);
      s.catalogViewer?.setForceRefresh();
      s.catalogNavigator.openPageById(e, t);
      return;
    }
    this.toggleCatalog(a);
    let o = this.ensureCatalogState(a);
    o._requestedPage.requestById = e;
    o._requestedPage.requestedOfferId = t;
  }
  openCatalogPageByOfferId(e, t = null) {
    let r = t ?? CatalogType.NORMAL;
    let a = this.getCatalogState(r);
    if (this._initialized && a?.catalogNavigator?.initialized) {
      this.toggleCatalog(r, true, false);
      a.catalogViewer?.setForceRefresh();
      a.catalogNavigator.openPageByOfferId(e);
      return;
    }
    this.toggleCatalog(r);
    let s = this.ensureCatalogState(r);
    s._requestedPage.requestById = CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH;
    s._requestedPage.requestedOfferId = e;
  }
  redeemVoucher(e) {
    if (e !== "") {
      this.send(new RedeemVoucherMessageComposer(e));
    }
  }
  sendGetProductOffer(e) {
    this.send(new GetProductOfferComposer(e));
  }
  loadCatalogPage(e, t, r) {
    let a = this.ensureCatalogState(r);
    a.lastPageRequestId = e;
    if (getPrivateMarketplacePage(e) != null) {
      this.setCatalogBusy(r, false);
      a.catalogViewer?.showCatalogPage(e, "marketplace_private", new PageLocalization([], []), [], -1, false);
      return;
    }
    this.setCatalogBusy(r, true);
    this.send(new GetCatalogPageComposer(e, t, r));
  }
  getProductData(e) {
    return this._sessionDataManager?.getProductData(e) ?? null;
  }
  getFurnitureData(e, t) {
    return this._sessionDataManager == null
      ? null
      : t === ProductTypeEnum.PRODUCT_TYPE_STUFF
        ? this._sessionDataManager.getFloorItemData(e)
        : t === ProductTypeEnum.PRODUCT_TYPE_ITEM
          ? this._sessionDataManager.getWallItemData(e)
          : null;
  }
  getFurnitureDataByName(e, t, r = 0) {
    return this._sessionDataManager == null
      ? null
      : t === ProductTypeEnum.PRODUCT_TYPE_STUFF
        ? this._sessionDataManager.getFloorItemDataByName(e)
        : t === ProductTypeEnum.PRODUCT_TYPE_ITEM
          ? this._sessionDataManager.getWallItemDataByName(e)
          : null;
  }
  displayProductIcon(e, t, r) {
    this._utils.displayProductIcon(e, t, r);
  }
  getPixelEffectIcon(e) {
    return (
      this._inventory?.assets?.getAssetByName(`fx_icon_${e}_png`)?.content?.clone() ??
      new BitmapData(1, 1, true, 16777215)
    );
  }
  getSubscriptionProductIcon(e) {
    return this.assets.getAssetByName("icon_hc")?.content?.clone() ?? new BitmapData(1, 1, true, 16777215);
  }
  getMintTokenProductIcon() {
    return this.assets.getAssetByName("minting_token_large")?.content?.clone() ?? new BitmapData(1, 1, true, 16777215);
  }
  getSeasonalCurrencyActivityPointType() {
    return this.getInteger("seasonalcurrencyindicator.currency", 1);
  }
  getPublicMarketPlaceOffers(e, t, r, a, s = true, o = MarketplaceOfferSource.ALL) {
    this.send(new GetMarketplaceOffersMessageComposer(e, t, r, a, s, o));
  }
  getOwnMarketPlaceOffers(e = MarketPlaceOfferState.OPEN) {
    this.send(new GetMarketplaceOwnOffersMessageComposer(e));
  }
  getRecyclerStatus() {
    this.send(new GetRecyclerStatusMessageComposer());
  }
  getRecyclerPrizes() {
    this.send(new GetRecyclerPrizesMessageComposer());
  }
  buyNftMarketplaceOffer(e, t) {
    this.send(new BuyNftMarketplaceOfferMessageComposer(e, t));
  }
  buyMarketPlaceOffer(e) {
    this.send(new BuyMarketplaceOfferMessageComposer(e));
  }
  cancelMarketPlaceOffer(e) {
    this.send(new CancelMarketplaceOfferMessageComposer(e));
  }
  cancelAllMarketPlaceOffers() {
    this.send(new CancelAllMarketplaceOffersMessageComposer());
  }
  clearOwnMarketPlaceHistory(e) {
    this.send(new ClearMarketplaceOwnHistoryMessageComposer(e));
  }
  getMarketplaceItemStats(e, t, r = null) {
    this.send(new GetMarketplaceItemStatsComposer(e, t, r));
  }
  getHabboClubOffers(e) {
    this.send(new GetClubOffersMessageComposer(e));
  }
  getRoomAdsPurchaseInfo() {
    this.send(new GetRoomAdPurchaseInfoComposer());
  }
  purchaseProduct(e, t, r = "", a = 1) {
    let s = this._roomAdPurchaseData;
    if (s != null && s.offerId === t) {
      if (s.extended && s.expirationTime != null && s.expirationTime.getTime() < Date.now()) {
        s.extended = false;
      }
      this.send(
        new PurchaseRoomAdMessageComposer(e, t, s.flatId, s.name ?? "", s.extended, s.description, s.categoryId),
      );
      return;
    }
    this.send(new PurchaseFromCatalogComposer(e, t, r, a));
  }
  purchaseProductAsGift(e, t, r, a, s, o, d, c, f = false) {
    this.send(new PurchaseFromCatalogAsGiftComposer(e, t, r, a, s, o, d, c, f));
  }
  sendRecycleItems(e) {
    this.send(new RecycleItemsMessageComposer(e));
  }
  purchaseVipMembershipExtension(e) {
    this.send(new PurchaseVipMembershipExtensionComposer(e));
  }
  purchaseBasicMembershipExtension(e) {
    this.send(new PurchaseBasicMembershipExtensionComposer(e));
  }
  buySnowWarTokensOffer(e) {
    let t = this.getGameTokensOffer(e);
    if (t != null) {
      this.showPurchaseConfirmation(t, -1, t.localizationId, 1, null);
      return;
    }
    this.send(new GetSnowWarGameTokensOfferComposer());
  }
  purchaseGameTokensOffer(e) {
    let t = this.getGameTokensOffer(e);
    if (t != null) {
      this.send(new PurchaseSnowWarGameTokensOfferComposer(t.offerId));
    }
  }
  purchaseMintTokens(e, t) {
    this.send(new PurchaseMintTokenMessageComposer(e, t));
  }
  purchaseNftOffer(e, t) {
    this.send(new NftStorePurchaseMessageComposer(e, t));
  }
  purchaseOffer(e, t = "", r = 1) {
    let o = (this.getCatalogNavigator(CatalogType.NORMAL)?.getNodesByOfferId(e, true) ?? null)?.[0]?.pageId ?? -1;
    if (o >= 0) {
      this.purchaseProduct(o, e, t, r);
    }
  }
  purchaseWillBeGift(e) {
    this._purchaseWillBeGift = e;
  }
  approveName(e, t) {
    this.send(new ApproveNameMessageComposer(e, t));
  }
  getSellablePetPalettes(e) {
    let t = this._sellablePetPalettes.getValue(e) ?? null;
    return t != null ? t.slice() : (this.send(new GetSellablePetPalettesComposer(e)), null);
  }
  rememberPageDuringVipPurchase(e) {
    let t = this.currentCatalogNavigator?.getNodeById(e) ?? null;
    this._vipPurchaseReturnPage = t?.pageName ?? "frontpage";
  }
  forgetPageDuringVipPurchase() {
    this._vipPurchaseReturnPage = null;
    this._doNotCloseAfterVipPurchase = false;
  }
  doNotCloseAfterVipPurchase() {
    this._doNotCloseAfterVipPurchase = this._vipPurchaseReturnPage != null;
  }
  sendRoomAdPurchaseInitiatedEvent() {
    this.send(new RoomAdPurchaseInitiatedComposer());
  }
  showPurchaseConfirmation(e, t, r, a, s, o = null, d = true, c = null, f = null) {
    if (t === CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH) {
      let u = this.currentCatalogNavigator?.getNodesByOfferId(e.offerId, true)?.[0] ?? null;
      if (u != null) {
        t = u.pageId;
      }
    }
    if (this.isHabbiconOfferOwned(e)) {
      this.showHabbiconAlreadyOwnedAlert();
      return;
    }
    let l = this.multiplePurchaseEnabled
      ? this._utils.calculateBundlePrice(true, e.priceInCredits, a)
      : e.priceInCredits;
    let b = this.multiplePurchaseEnabled
      ? this._utils.calculateBundlePrice(true, e.priceInActivityPoints, a)
      : e.priceInActivityPoints;
    let _ = e instanceof GameTokensOffer;
    if (l > 0 && l > this._purse.credits && !_) {
      this.showNotEnoughCreditsAlert();
      return;
    }
    if (b > 0 && b > this._purse.getActivityPointsForType(e.activityPointType) && !_) {
      this.showNotEnoughActivityPointsAlert(e.activityPointType);
      return;
    }
    if (
      e instanceof Offer ||
      this._purchaseWillBeGift ||
      e instanceof GameTokensOffer ||
      e instanceof MintTokenPurchaseOffer ||
      e instanceof NftStorePurchaseOffer
    ) {
      if (this._confirmationDialog == null || this._confirmationDialog.disposed) {
        if (this._localization == null || this._roomEngine == null) return;
        this._confirmationDialog = new PurchaseConfirmationDialog(this._localization, this.assets);
      }
      let u = this._friendList?.getFriendNames() ?? [];
      let p = c;
      if (p == null) {
        p = this._giftReceiver;
      }
      this._confirmationDialog.showOffer(this, this._roomEngine, e, t, r, a, s, u, p, f);
    } else if (e instanceof ClubBuyOfferData) {
      if (t === -1) {
        let u = this.currentCatalogNavigator?.getNodeByName(CatalogPageName.CATALOG_PAGE_CLUB) ?? null;
        if (u != null) {
          t = u.pageId;
        }
      }
      if (t >= 0) {
        this._clubBuyController?.showConfirmation(e, t);
      }
    }
    if (this._purchaseWillBeGift) {
      this._purchaseWillBeGift = false;
      this._confirmationDialog.turnIntoGifting();
    }
  }
  showNotEnoughCreditsAlert() {
    this._windowManager?.confirm(
      "${catalog.alert.notenough.title}",
      "${catalog.alert.notenough.credits.description}",
      0,
      this.noCreditsConfirmDialogEventProcessor,
    );
  }
  showNotEnoughEmeraldsAlert() {
    this._windowManager?.alert(
      "${catalog.alert.notenough.emeralds.title}",
      "${catalog.alert.notenough.emeralds.description}",
      0,
      this.alertDialogEventProcessor,
    );
  }
  showNotEnoughActivityPointsAlert(e) {
    let t = this.getActivityPointName(e);
    let r = this.localization.getLocalizationWithParams(
      "catalog.alert.notenough.activitypoints.title",
      "",
      "currencyname",
      t,
    );
    let a = this.localization.getLocalizationWithParams(
      "catalog.alert.notenough.activitypoints.description",
      "",
      "currencyname",
      t,
    );
    if (e === ActivityPointTypeEnum.DUCKET) {
      this._windowManager?.confirm(r, a, 0, this.noDucketsConfirmDialogEventProcessor);
    } else {
      this._windowManager?.alert(r, a, 0, this.alertDialogEventProcessor);
    }
  }
  setImageFromAsset(e, t, r) {
    if (t === "") return;
    let a = this.assets.getAssetByName(t);
    if (a?.content instanceof BitmapData) {
      if (e != null) {
        HabboCatalog.setElementImageCentered(e, a.content);
      }
      return;
    }
    let s = this.assets.loadAssetFromFile(t, new URLRequest(`${this.imageGalleryHost}${t}.png`), "image/png");
    if (r != null) {
      s.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, r);
    }
  }
  setLeftPaneVisibility(e) {
    let t = this._mainContainer?.findChildByName("navigationContainer");
    if (t != null) {
      t.visible = e;
    }
    let r = this._mainContainer?.findChildByName("searchContainer");
    if (r != null) {
      r.visible = e;
    }
  }
  isHabbiconOfferOwned(e) {
    return !this.getBoolean("habbicons.enabled") ||
      e == null ||
      e.product == null ||
      e.product.productType !== ProductTypeEnum.PRODUCT_TYPE_HABBICON ||
      this._habbiconController == null
      ? false
      : this.isHabbiconOwned(Number(e.product.extraParam) | 0);
  }
  isHabbiconOwned(e) {
    return !this.getBoolean("habbicons.enabled") || this._habbiconController == null
      ? false
      : this._habbiconController.tryGetOwnedHabbicon(e) != null;
  }
  showHabbiconAlreadyOwnedAlert() {
    this._windowManager?.alert(
      "${catalog.alert.purchaseerror.title}",
      "${habbicon.catalog.already_owned}",
      0,
      this.alertDialogEventProcessor,
    );
  }
  setupInventoryForRecycler(e) {
    this._inventory?.setupRecycler(e);
  }
  useNonTabbedCatalog(e = null) {
    return e === CatalogType.BUILDER ? true : this.getBoolean("client.desktop.use.non.tabbed.catalog");
  }
  verifyClubLevel(e = HabboClubLevelEnum.CLUB) {
    return (this._sessionDataManager?.clubLevel ?? 0) >= e ? true : (this.openClubCenter(), false);
  }
  isDraggable(e) {
    let t = this._currentRoomSession;
    return (
      this.getBoolean("catalog.drag_and_drop") &&
      t != null &&
      (this._catalogViewer?.currentPage == null || this._catalogViewer.currentPage.allowDragging) &&
      ((this._catalogType === CatalogType.NORMAL &&
        (t.isRoomOwner || (t.isGuildRoom && t.roomControllerLevel >= RoomControllerLevelEnum.GUILD_MEMBER))) ||
        (this._catalogType === CatalogType.BUILDER &&
          this.getBuilderFurniPlaceableStatusForOffer(e) === BuilderFurniPlaceableStatus.OKAY)) &&
      e.pricingModel !== Offer.PRICING_MODEL_BUNDLE &&
      e.pricingModel !== Offer.PRICING_MODEL_MULTI &&
      e.product != null &&
      e.product.productType !== ProductTypeEnum.PRODUCT_TYPE_EFFECT &&
      e.product.productType !== ProductTypeEnum.PRODUCT_TYPE_CLUB
    );
  }
  getBuilderFurniPlaceableStatusForOffer(e) {
    if (e == null) return BuilderFurniPlaceableStatus.MISSING_OFFER;
    if (this.builderFurniCount < 0 || this.builderFurniCount >= this.builderFurniLimit)
      return BuilderFurniPlaceableStatus.FURNI_LIMIT_REACHED;
    let t = this._currentRoomSession;
    return t == null ? BuilderFurniPlaceableStatus.NOT_IN_ROOM : this.getBuilderFurniPlaceableStatus(t);
  }
  canPlaceWithBC() {
    let e = this._currentRoomSession;
    return e == null ? false : this.getBuilderFurniPlaceableStatus(e) === BuilderFurniPlaceableStatus.OKAY;
  }
  requestSelectedItemToMover(e, t, r = false) {
    if (!this.isDraggable(t) || this._roomEngine == null || t.product == null) return;
    let a = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    switch (t.product.productType) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        a = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        a = RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM;
        break;
      default:
        return;
    }
    if (
      this._roomEngine.initializeRoomObjectInsert(
        RoomObjectPlacementSource.CATALOG,
        -t.offerId,
        a,
        t.product.productClassId,
        t.product.extraParam || null,
        t.page?.layoutCode === RecolorableFurnitureCatalogWidget.PAGE_LAYOUT
          ? RecolorableFurnitureCatalogWidget.createStuffData(t.product.extraParam)
          : null,
        -1,
        -1,
        null,
        r,
      )
    ) {
      this._offerInFurniPlacing = t;
      this._offerPlacingCallbackReceiver = e;
      this.hideMainWindow();
      this._isPlacingFurni = true;
      this._keepPlacingAfterPurchase = r;
    }
  }
  openInventoryCategory() {
    return this._inventory?.requestSelectedFurniToRecycler() ?? 0;
  }
  returnInventoryFurniFromRecycler(e) {
    return this._inventory?.returnInventoryFurniFromRecycler(e) ?? false;
  }
  syncPlacedOfferWithPurchase(e) {
    if (this._placedObjectPurchaseData != null && this._placedObjectPurchaseData.offerId !== e.offerId) {
      this.resetPlacedOfferData();
    }
  }
  reset(e = false) {
    this._initialized = false;
    this._catalogViewer = null;
    this._mainContainer = null;
    if (this._catalogStates != null) {
      for (let t of this._catalogStates.values()) t.dispose();
      this._catalogStates = null;
    }
    this._catalogNavigators.clear();
    if (this._keyUpSearchTimer != null) {
      this._keyUpSearchTimer.stop();
      this._keyUpSearchTimer.removeEventListener(TimerEvent.TIMER, this.onKeyUpSearchTimer);
      this._keyUpSearchTimer = null;
    }
    if (!(e || (this._sessionDataManager?.loadProductData(this) ?? false))) {
      this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_NOT_READY));
    }
  }
  resetPlacedOfferData(e = false) {
    if (!e) {
      this.resetObjectMover();
    }
    let t = this._placedObjectPurchaseData;
    if (t == null) return;
    let r = this._roomEngine;
    if (r != null && !r.disposed)
      switch (t.category) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          r.disposeObjectFurniture(t.roomId, t.objectId);
          break;
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          switch (t.furniData?.className) {
            case "floor":
            case "wallpaper":
            case "landscape":
              this.updateRoom("reset", "");
              break;
            default:
              r.disposeObjectWallItem(t.roomId, t.objectId);
              break;
          }
          break;
        default:
          r.deleteRoomObject(t.objectId, t.category);
          break;
      }
    t.dispose();
    this._placedObjectPurchaseData = null;
  }
  updateRoom(e, t) {
    let r = this._roomEngine;
    if (r == null) return;
    let a = r.activeRoomId;
    let s = r.getRoomStringValue(a, RoomObjectVariableEnum.ROOM_WALL_TYPE) || "101";
    let o = r.getRoomStringValue(a, RoomObjectVariableEnum.ROOM_FLOOR_TYPE) || "101";
    let d = r.getRoomStringValue(a, RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE) || "1.1";
    r.updateObjectRoom(a, e === "floor" ? t : o, e === "wallpaper" ? t : s, e === "landscape" ? t : d, true);
  }
  furniDataReady() {
    this._furnitureData = this._sessionDataManager?.getFurniData(this) ?? null;
    this._searchEntriesDirty = true;
    this._furniSearchIndex = null;
  }
  _rf895dd3dc85e72() {
    this.furniDataReady();
    for (let t of this._catalogStates?.values() ?? []) {
      let r = t.catalogViewer?.currentPage;
      if (r?.mode === CatalogPage.MODE_SEARCH) {
        t._rdaeb5ced385e2f = true;
      } else {
        r?._r1755c172046b2c();
      }
    }
    let e = this.getCatalogState(this._catalogType);
    if (e != null && this.isMainWindowVisible(e)) {
      this._r9d57c93c84027c(e);
    }
  }
  _r9d57c93c84027c(e) {
    if (e._rdaeb5ced385e2f) {
      e._rdaeb5ced385e2f = false;
      if (e.catalogViewer?.currentPage?.mode === CatalogPage.MODE_SEARCH) {
        this.performSearch(this._r06859b1836b24b(), true);
      }
    }
  }
  productDataReady() {
    this._productsReady = true;
    this._searchEntriesDirty = true;
    this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_INITIALIZED));
    if (this._pendingToggleType != null) {
      let e = this._pendingToggleType;
      let t = this._pendingToggleForceOpen;
      let r = this._pendingToggleShowFrontPage;
      this._pendingToggleType = null;
      this.toggleCatalog(e, t, r);
    }
  }
  update(e) {
    this._roomPreviewer?.updatePreviewRoomView();
    if (getTimer() - this._builderMembershipDisplayUpdateTime > 500) {
      let t = this.builderSecondsLeft;
      let r = this.builderSecondsLeftWithGrace;
      if ((t > -3 && t < 200) || (r > -3 && r < 200)) {
        this.refreshBuilderStatus();
      }
    }
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2))
      switch (t[1]) {
        case "open":
          if (t.length > 2) {
            this.openCatalogPage(t[2] ?? "");
          } else {
            this.openCatalog();
          }
          break;
        case "warehouse":
          if (t.length > 2) {
            this.openCatalogPage(t[2] ?? "", CatalogType.BUILDER);
          } else {
            this.toggleCatalog(CatalogType.BUILDER, true);
          }
          break;
        case "club_buy":
          this.openClubCenter();
          break;
        case "habbicons":
          if (this.getBoolean("habbicons.enabled")) {
            this.context.createLinkEvent("habbicons/open");
          }
          break;
        default:
          break;
      }
  }
  getProperty(e, t) {
    if (typeof t == "string") {
      let r = super.getProperty(e);
      return r.length > 0 ? r : t;
    }
    return super.getProperty(e, t ?? null);
  }
  getCatalogNavigator(e) {
    return this._catalogNavigators.get(e) ?? null;
  }
  getClubBuyController() {
    if (this._clubBuyController == null) {
      this._clubBuyController = new ClubBuyController(this);
    }
    return this._clubBuyController;
  }
  toggleBuilderCatalog() {
    this.toggleCatalog(CatalogType.BUILDER);
  }
  openRentConfirmationWindow(e, t, r = -1, a = -1, s = false) {
    this._rentConfirmationWindow ??= new RentConfirmationWindow(this);
    this._rentConfirmationWindow.show(e, t, r, a, s);
  }
  itemAddedToInventory(e, t, r) {
    if (
      this._placedObjectPurchaseData == null ||
      this._placedObjectPurchaseData.productClassId !== e ||
      this._placedObjectPurchaseData.roomId !== (this._roomEngine?.activeRoomId ?? 0)
    )
      return;
    let a = t;
    let s = this._placedObjectPurchaseData.category;
    let o = this._placedObjectPurchaseData.wallLocation;
    let d = Math.trunc(this._placedObjectPurchaseData.x);
    let c = Math.trunc(this._placedObjectPurchaseData.y);
    let f = Math.trunc(this._placedObjectPurchaseData.direction);
    switch (s) {
      case FurniCategory.FLOOR: {
        let l =
          this._roomEngine?.getRoomStringValue(this._roomEngine.activeRoomId, RoomObjectVariableEnum.ROOM_FLOOR_TYPE) ??
          null;
        if (this._placedObjectPurchaseData.extraParameter !== l) {
          this.send(new RequestRoomPropertySet(a));
        }
        break;
      }
      case FurniCategory.WALL_PAPER: {
        let l =
          this._roomEngine?.getRoomStringValue(this._roomEngine.activeRoomId, RoomObjectVariableEnum.ROOM_WALL_TYPE) ??
          null;
        if (this._placedObjectPurchaseData.extraParameter !== l) {
          this.send(new RequestRoomPropertySet(a));
        }
        break;
      }
      case FurniCategory.LANDSCAPE: {
        let l =
          this._roomEngine?.getRoomStringValue(
            this._roomEngine.activeRoomId,
            RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE,
          ) ?? null;
        if (this._placedObjectPurchaseData.extraParameter !== l) {
          this.send(new RequestRoomPropertySet(a));
        }
        break;
      }
      default:
        this.send(new PlaceObjectMessageComposer(a, s, o, d, c, f));
        break;
    }
    this.resetPlacedOfferData();
  }
  toggleCatalog(e, t = false, r = true, a = "manual") {
    if (
      !(this._sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false) &&
      !this.getBoolean("builders.club.enabled")
    ) {
      e = CatalogType.NORMAL;
    }
    this._keyUpSearchTimer?.stop();
    this.cancelFurniInMover();
    let s = this._initialized;
    if (this._catalogStates == null && !this.initCatalog(e)) {
      this._pendingToggleType = e;
      this._pendingToggleForceOpen = t;
      this._pendingToggleShowFrontPage = r;
      return;
    }
    this._pendingToggleType = null;
    let o = this.getCatalogState(this._catalogType);
    let d = this.setActiveCatalogState(e);
    let c = this.mainWindowVisible();
    let f = o != null && o !== d;
    if (d.catalogNavigator == null || !d.catalogNavigator.initialized) {
      this.refreshCatalogIndex(e);
    }
    if (f && o != null && this.isMainWindowVisible(o)) {
      this.hideMainWindow(o, false);
    }
    if (!f && c && !t) {
      this.hideMainWindow(d, true);
    } else {
      if (!c || t || f) {
        if (e === CatalogType.BUILDER && a === "manual" && s && !c) {
          this.send(new BuildersClubQueryFurniCountMessageComposer());
        }
        if (this._newAdditionsAvailable) {
          this._newAdditionsAvailable = false;
          this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_NEW_ITEMS_HIDE));
          this.markNewAdditionPageOpened();
        }
        this.showMainWindow(d);
        if (r && d.catalogViewer?.currentPage == null && d.catalogNavigator?.initialized) {
          d.catalogNavigator.showIndex();
          d.catalogNavigator.loadFrontPage();
        } else {
          if (d.catalogViewer?.currentPage != null) {
            this.dispatchRoomChangedToCatalogPage(d);
          }
        }
      }
    }
    if (this.mainWindowVisible() && this._mainContainer != null) {
      this._mainContainer.activate();
      this.focusSearchInput(this._mainContainer);
    }
    this.refreshCatalogWindowChrome(e, d.mainContainer);
    this.refreshBuilderStatus();
    if (this.mainWindowVisible() && this._recycler != null && this.getCurrentLayoutCode() === "recycler") {
      this._recycler.activate();
    } else {
      if (
        !this.mainWindowVisible() &&
        this._recycler != null &&
        o?.catalogViewer?.getCurrentLayoutCode() === "recycler"
      ) {
        this._recycler.cancel();
      }
    }
    if (this._recycler != null) {
      this.setupInventoryForRecycler(this._recycler.active && this.mainWindowVisible());
    }
  }
  static setElementImageCentered(e, t) {
    let r = e;
    if (r != null) {
      if (r.bitmap == null) {
        r.bitmap = new BitmapData(e.width, e.height, true, 16777215);
      }
      r.bitmap.fillRect(r.bitmap.rect, 16777215);
      r.bitmap.copyPixels(
        t,
        t.rect,
        new FlashPoint((e.width - t.width) / 2, (e.height - t.height) / 2),
        null,
        null,
        false,
      );
      e.invalidate();
    }
  }
  initCatalog(e = null) {
    return this._initialized
      ? true
      : !this._productsReady || this._windowManager == null
        ? false
        : (this._furniDataRefreshNeeded && this.refreshFurniData(),
          this.createCatalogWindowStates(),
          this.setActiveCatalogState(e ?? CatalogType.NORMAL),
          (this._initialized = true),
          this.updatePurse(),
          (this._marketPlace ??= new MarketPlaceLogic(this, this._windowManager, this._roomEngine)),
          this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_INITIALIZED)),
          this.send(new BuildersClubQueryFurniCountMessageComposer()),
          true);
  }
  createCatalogWindowStates() {
    this._catalogStates = new Map();
    this._catalogNavigators.clear();
    this.createCatalogWindowState(CatalogType.NORMAL);
    this.createCatalogWindowState(CatalogType.BUILDER);
  }
  createCatalogWindowState(e) {
    let t = this._catalogStates?.get(e) ?? null;
    if (t != null) return t;
    let r = new CatalogWindowState(e);
    r.mainContainer = this.createMainWindow(e);
    if (r.mainContainer != null) {
      if (e === CatalogType.BUILDER) {
        r.mainContainer.height += 15;
      }
      r.catalogNavigator = new CatalogNavigator(this, r.mainContainer, e);
      r.catalogViewer = new CatalogViewer(this, r.mainContainer.findChildByName("layoutContainer"), e);
      this.setElementImageForContainer(r.mainContainer, "creditsIcon", "purse_coins_small");
      this.setElementImageForContainer(r.mainContainer, "pixelsIcon", "purse_pixels_small");
      this.setElementImageForContainer(r.mainContainer, "clubIcon", "purse_club_small");
    }
    this._catalogStates ??= new Map();
    this._catalogStates.set(e, r);
    if (r.catalogNavigator != null) {
      this._catalogNavigators.set(e, r.catalogNavigator);
    }
    return r;
  }
  createMainWindow(e) {
    let t = this.getCatalogWindowAssetName(e);
    let r = this.assets.getAssetByName(t);
    if (r?.content == null || this._windowManager == null) return null;
    let a = this._windowManager.buildFromXML(r.content, HabboCatalog.DESKTOP_WINDOW_LAYER);
    if (a == null) return null;
    let s = Array.isArray(a.tags) ? a.tags.slice() : [];
    if (!s.includes("habbo_catalog")) {
      s.push("habbo_catalog");
    }
    a.tags = s;
    a.position = this._storedWindowPosition.clone();
    a.visible = false;
    a.addEventListener(WindowEvent.WINDOW_EVENT_RELOCATE, this.onMainWindowRelocate.bind(this));
    if (a.parent != null) {
      a.parent.removeChild(a);
    }
    (a.findChildByName("titlebar_close_button") ?? a.findChildByTag("close"))?.addEventListener(
      WindowMouseEvent.CLICK,
      () => this.onWindowClose(),
    );
    let d = a.findChildByName("search.input");
    if (d != null) {
      let c = this.onSearchInputEvent.bind(this);
      d.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, c);
      d.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, c);
      d.setSelection(0, d.text.length);
      a.findChildByName("clear_search_button")?.addEventListener(WindowMouseEvent.CLICK, this.onClearSearch.bind(this));
    }
    this.refreshCatalogWindowChrome(e, a);
    return a;
  }
  createRecycler() {
    this._recycler = new RecyclerLogic(this, this._windowManager);
  }
  showMainWindow(e = null) {
    e ??= this.getCatalogState(this._catalogType);
    !(this._windowManager == null || e?.mainContainer == null || e.mainContainer.parent != null) &&
      (this.applyCatalogWindowPosition(e.mainContainer),
      (e.mainContainer.visible = true),
      this._windowManager.getDesktop(HabboCatalog.DESKTOP_WINDOW_LAYER)?.addChild(e.mainContainer),
      this._r9d57c93c84027c(e));
  }
  hideMainWindow(e = null, t = true) {
    e ??= this.getCatalogState(this._catalogType);
    !(this._windowManager == null || e?.mainContainer == null || e.mainContainer.parent == null) &&
      (this._doNotCloseAfterVipPurchase ||
        (this.storeCatalogWindowPosition(e.mainContainer),
        (e.mainContainer.visible = false),
        this._windowManager.getDesktop(HabboCatalog.DESKTOP_WINDOW_LAYER)?.removeChild(e.mainContainer),
        t && e.catalogViewer?.closeCurrentPage()),
      this._recycler != null &&
        this.getCurrentLayoutCode() === "recycler" &&
        (this._recycler.cancel(), this.setupInventoryForRecycler(false)),
      (this._doNotCloseAfterVipPurchase = false));
  }
  mainWindowVisible(e = null) {
    return this.isMainWindowVisible(this.getCatalogState(e ?? this._catalogType));
  }
  isMainWindowVisible(e) {
    return this._windowManager != null && e?.mainContainer?.parent != null;
  }
  getCatalogState(e) {
    return this._catalogStates?.get(e) ?? null;
  }
  ensureCatalogState(e) {
    this._catalogStates ??= new Map();
    return this.getCatalogState(e) ?? this.createCatalogWindowState(e);
  }
  setActiveCatalogState(e) {
    this._catalogType = e;
    let t = this.ensureCatalogState(e);
    this._mainContainer = t.mainContainer;
    this._catalogViewer = t.catalogViewer;
    return t;
  }
  storeCatalogWindowPosition(e) {
    if (!(
      e == null ||
      this._syncingWindowPositions ||
      (this._storedWindowPosition.x === e.x && this._storedWindowPosition.y === e.y)
    )) {
      this._storedWindowPosition = new FlashPoint(e.x, e.y);
      this.syncCatalogWindowPositions();
    }
  }
  applyCatalogWindowPosition(e) {
    if (e != null) {
      this.setCatalogWindowPosition(e, this._storedWindowPosition);
    }
  }
  syncCatalogWindowPositions() {
    if (this._catalogStates != null)
      for (let e of this._catalogStates.values())
        this.setCatalogWindowPosition(e.mainContainer, this._storedWindowPosition);
  }
  onMainWindowRelocate(e) {
    if (!this._syncingWindowPositions) {
      this.storeCatalogWindowPosition(e.target);
    }
  }
  setCatalogWindowPosition(e, t) {
    if (!(e == null || t == null || (e.x === t.x && e.y === t.y))) {
      this._syncingWindowPositions = true;
      e.position = t.clone();
      this._syncingWindowPositions = false;
    }
  }
  refreshCatalogIndex(e) {
    this.send(new GetCatalogIndexComposer(e));
  }
  markNewAdditionPageOpened() {
    this.send(new MarkCatalogNewAdditionsPageOpenedComposer());
  }
  initBundleDiscounts() {
    this.sendGetBundleDiscountRuleset();
  }
  sendGetBundleDiscountRuleset() {
    this.send(new GetBundleDiscountRulesetComposer());
  }
  initializeRoomPreviewer() {
    if (!(this._roomPreviewer != null || this._roomEngine == null)) {
      this._roomPreviewer = new RoomPreviewer(this._roomEngine);
      this._roomPreviewer.createRoomForPreviews();
      this.registerUpdateReceiver(this, 1);
    }
  }
  getCurrentLayoutCode() {
    return this._catalogViewer?.getCurrentLayoutCode() ?? "";
  }
  isNewItemsNotificationEnabled() {
    return this.getBoolean("toolbar.new_additions.notification.enabled");
  }
  send(e) {
    this.connection?.send(e);
  }
  addMessageEvent(e) {
    if (this._communication != null) {
      this._messageEvents.push(this._communication.addHabboConnectionMessageEvent(e));
    }
  }
  registerMessageEvents() {
    this.addMessageEvent(new CatalogIndexMessageEvent((e) => this.onCatalogIndex(e)));
    this.addMessageEvent(new CatalogPageMessageEvent((e) => this.onCatalogPage(e)));
    this.addMessageEvent(new CatalogPublishedMessageEvent((e) => this.onCatalogPublished(e)));
    this.addMessageEvent(new CreditBalanceEvent((e) => this.onCreditBalance(e)));
    this.addMessageEvent(new ActivityPointsMessageEvent((e) => this.onActivityPoints(e)));
    this.addMessageEvent(new HabboActivityPointNotificationMessageEvent((e) => this.onActivityPointNotification(e)));
    this.addMessageEvent(new ScrSendUserInfoEvent((e) => this.onSubscriptionInfo(e)));
    this.addMessageEvent(new EmeraldBalanceMessageEvent((e) => this.onEmeraldBalance(e)));
    this.addMessageEvent(new SilverBalanceMessageEvent((e) => this.onSilverBalance(e)));
    this.addMessageEvent(new PurchaseErrorMessageEvent((e) => this.onPurchaseError(e)));
    this.addMessageEvent(new PurchaseNotAllowedMessageEvent((e) => this.onPurchaseNotAllowed(e)));
    this.addMessageEvent(new PurchaseOKMessageEvent((e) => this.onPurchaseOK(e)));
    this.addMessageEvent(new MarketPlaceOffersEvent((e) => this.onPublicMarketPlaceOffers(e)));
    this.addMessageEvent(
      new PrivateMarketplaceOffersReceivedEvent((e) => {
        if (e instanceof PrivateMarketplaceOffersReceivedEvent) {
          this._marketPlace?.onPrivateOffers("received", e);
        }
      }),
    );
    this.addMessageEvent(
      new PrivateMarketplaceOffersSentEvent((e) => {
        if (e instanceof PrivateMarketplaceOffersSentEvent) {
          this._marketPlace?.onPrivateOffers("sent", e);
        }
      }),
    );
    this.addMessageEvent(
      new PrivateMarketplaceBuyOfferResultEvent((e) => {
        if (e instanceof PrivateMarketplaceBuyOfferResultEvent) {
          this._marketPlace?.onPrivateOfferBuyResult(e);
        }
      }),
    );
    this.addMessageEvent(
      new PrivateMarketplaceCancelOffersResultEvent((e) => {
        if (e instanceof PrivateMarketplaceCancelOffersResultEvent) {
          this._marketPlace?.onPrivateOfferCancelResult(e);
        }
      }),
    );
    this.addMessageEvent(new MarketPlaceOwnOffersEvent((e) => this.onMarketPlaceOwnOffers(e)));
    this.addMessageEvent(new NftMarketplaceBuyOfferResultEvent((e) => this._marketPlace?.onNftBuyOfferResult(e)));
    this.addMessageEvent(new MarketplaceBuyOfferResultEvent((e) => this.onMarketPlaceBuyResult(e)));
    this.addMessageEvent(new MarketplaceCancelOfferResultEvent((e) => this.onMarketPlaceCancelResult(e)));
    this.addMessageEvent(new MarketplaceCancelAllOffersResultEvent((e) => this.onMarketPlaceCancelAllResult(e)));
    this.addMessageEvent(new MarketplaceClearOwnHistoryResultEvent((e) => this.onMarketPlaceClearOwnHistoryResult(e)));
    this.addMessageEvent(new GiftWrappingConfigurationEvent((e) => this.onGiftWrappingConfiguration(e)));
    this.addMessageEvent(new GiftReceiverNotFoundEvent((e) => this.onGiftReceiverNotFound(e)));
    this.addMessageEvent(new NotEnoughBalanceMessageEvent((e) => this.onNotEnoughBalance(e)));
    this.addMessageEvent(new VoucherRedeemOkMessageEvent((e) => this.onVoucherRedeemOk(e)));
    this.addMessageEvent(new VoucherRedeemErrorMessageEvent((e) => this.onVoucherRedeemError(e)));
    this.addMessageEvent(new NftMarketplaceItemStatsEvent((e) => this.onNftMarketplaceItemStats(e)));
    this.addMessageEvent(new MarketplaceItemStatsEvent((e) => this.onMarketplaceItemStats(e)));
    this.addMessageEvent(new MarketplaceConfigurationEvent((e) => this.onMarketplaceConfiguration(e)));
    this.addMessageEvent(new HabboClubOffersMessageEvent((e) => this.onMarketPlaceOffers(e)));
    this.addMessageEvent(new HabboClubExtendOfferMessageEvent((e) => this.onClubExtendOffer(e)));
    this.addMessageEvent(new ClubGiftInfoEvent((e) => this.onClubGiftInfo(e)));
    this.addMessageEvent(new ApproveNameMessageEvent((e) => this.onApproveNameResult(e)));
    this.addMessageEvent(
      new BuildersClubSubscriptionStatusMessageEvent((e) => this.onBuildersClubSubscriptionStatus(e)),
    );
    this.addMessageEvent(new BuildersClubFurniCountMessageEvent((e) => this.onBuildersClubFurniCount(e)));
    this.addMessageEvent(new ProductOfferEvent((e) => this.onProductOffer(e)));
    this.addMessageEvent(new GuildMembershipsMessageEvent((e) => this.onGuildMemberships(e)));
    this.addMessageEvent(new BundleDiscountRulesetMessageEvent((e) => this.onBundleDiscountRulesetMessageEvent(e)));
    this.addMessageEvent(new LimitedEditionSoldOutEvent((e) => this.onLimitedEditionSoldOut(e)));
    this.addMessageEvent(new RecyclerStatusMessageEvent((e) => this.onRecyclerStatus(e)));
    this.addMessageEvent(new RecyclerFinishedMessageEvent((e) => this.onRecyclerFinished(e)));
    this.addMessageEvent(new RecyclerPrizesMessageEvent((e) => this.onRecyclerPrizes(e)));
    this.addMessageEvent(new SellablePetPalettesMessageEvent((e) => this.onSellablePalettes(e)));
    this.addMessageEvent(new NftStorePurchaseMessageEvent((e) => this.onNftStorePurchase(e)));
    this.addMessageEvent(new LtdRaffleEnteredMessageEvent((e) => this.onLtdRaffleEntered(e)));
    this.addMessageEvent(new LtdRaffleResultMessageEvent((e) => this.onLtdRaffleResult(e)));
    this.addMessageEvent(new SnowWarGameTokensMessageEvent((e) => this.onSnowWarGameTokenOffer(e)));
  }
  createOffer(e, t = this._catalogType) {
    let r = [];
    let a = this.getProductData(e.localizationId);
    for (let o of e.products) {
      let d = this.getFurnitureData(o.furniClassId, o.productType);
      r.push(
        new Product(
          o.productType,
          o.furniClassId,
          o.extraParam,
          this.getProductCountOverride(e.localizationId, d, o.productCount),
          a,
          d,
          this,
          o.uniqueLimitedItem,
          o.uniqueLimitedItemSeriesSize,
          o.uniqueLimitedItemsLeft,
        ),
      );
    }
    if (r.length === 0 && !HabboCatalogUtils.buildersClub(e.localizationId)) return null;
    let s = new Offer(
      e.offerId,
      e.localizationId,
      e.isRent,
      e.priceInCredits,
      e.priceInActivityPoints,
      e.activityPointType,
      e.priceInSilver,
      e.giftable,
      e.clubLevel,
      r,
      e.bundlePurchaseAllowed,
      this,
    );
    return s.productContainer != null && this.isOfferCompatibleWithCatalogType(s, t) ? s : (s.dispose(), null);
  }
  isOfferCompatibleWithCatalogType(e, t) {
    return (
      t === CatalogType.NORMAL ||
      (e.pricingModel !== Offer.PRICING_MODEL_BUNDLE && e.pricingModel !== Offer.PRICING_MODEL_MULTI)
    );
  }
  getProductCountOverride(e, t, r) {
    return (e === "wf_storage_furni_bd" && t?.className === "wf_storage_furni1") ||
      (e === "wf_storage_coins_bd" && t?.className === "wf_storage_coins2")
      ? 5
      : r;
  }
  updatePurse() {
    if (this._localization == null) return;
    this._localization.registerParameter("catalog.purse.creditbalance", "balance", String(this._purse.credits));
    this._localization.registerParameter(
      "catalog.purse.pixelbalance",
      "balance",
      String(this._purse.getActivityPointsForType(ActivityPointTypeEnum.DUCKET)),
    );
    let e = this._purse.hasClubLeft
      ? this._purse.isVIP
        ? "catalog.purse.vipdays"
        : "catalog.purse.clubdays"
      : "catalog.purse.club.join";
    if (this._purse.hasClubLeft) {
      this._localization.registerParameter(e, "days", String(this._purse.clubDays));
      this._localization.registerParameter(e, "months", String(this._purse.clubPeriods));
    }
    for (let t of this._catalogStates?.values() ?? []) {
      let r = t.mainContainer;
      if (r == null) continue;
      let a = r.findChildByName("clubText");
      if (a != null) {
        a.caption = this._localization.getLocalization(e);
      }
      let s = r.findChildByName("clubIcon");
      if (s != null) {
        s.style = this._purse.isVIP ? 20 : 19;
      }
    }
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }
  setElementImage(e, t) {
    this.setElementImageForContainer(this._mainContainer, e, t);
  }
  setElementImageForContainer(e, t, r) {
    let a = e?.findChildByName(t);
    let s = this.assets.getAssetByName(r);
    if (a != null && s?.content instanceof BitmapData) {
      HabboCatalog.setElementImageCentered(a, s.content);
    }
  }
  getGameTokensOffer(e) {
    switch (e) {
      case HabboCatalog.GET_SNOWWAR_TOKENS:
        return this._snowWarTokensOffer;
      case HabboCatalog.GET_SNOWWAR_TOKENS2:
        return this._snowWarTokensOffer2;
      case HabboCatalog.GET_SNOWWAR_TOKENS3:
        return this._snowWarTokensOffer3;
      default:
        return null;
    }
  }
  getCatalogWindowAssetName(e) {
    return this.useNonTabbedCatalog(e) ? "catalog_ubuntu" : "catalog_ubuntu_with_tabs";
  }
  focusSearchInput(e) {
    let t = e.findChildByName("search.input");
    if (t != null) {
      t.focus();
      t.setSelection(0, t.text.length);
    }
  }
  setCatalogBusy(e, t) {
    let r = this.getCatalogState(e)?.mainContainer ?? null;
    if (r == null) return;
    r.caption = t ? "${generic.loading}" : e === CatalogType.NORMAL ? "${catalog.title}" : "${builder.catalog.title}";
    let a = r.findChildByName("search_waiting_for_results_mask");
    if (a != null) {
      a.visible = t;
    }
  }
  refreshCatalogWindowChrome(e, t) {
    if (t == null) return;
    let r = e === CatalogType.NORMAL;
    t.color = r ? 4296112 : 16758076;
    t.caption = r ? "${catalog.title}" : "${builder.catalog.title}";
    let a = t.findChildByName("catalog.header.background.border");
    if (a != null) {
      a.color = r ? 4281819765 : 4283320388;
    }
    let s = t.findChildByName("catalog.header.background.body");
    if (s != null) {
      s.color = r ? 4279123794 : 4281149220;
    }
    let o = t.findChildByName("catalog.mode.header");
    if (o != null) {
      o.visible = r;
    }
    let d = t.findChildByName("builder.mode.header");
    if (d != null) {
      d.visible = !r;
    }
  }
  onClearSearch(e = null) {
    let t = this._mainContainer?.findChildByName("search.input");
    if (t == null || this._mainContainer == null) return;
    this._keyUpSearchTimer?.stop();
    t.text = "";
    t.setSelection(0, t.text.length);
    t.focus();
    let r = this._mainContainer.findChildByName("search.clear.icon");
    if (r != null) {
      r.assetUri = "common_small_pen";
    }
    let a = this._catalogViewer?.previousPageId ?? 0;
    if (a > 0 || getPrivateMarketplacePage(a) != null) {
      this.currentCatalogNavigator?.openPageById(a, -1);
    }
    let s = this._mainContainer.findChildByName("search.helper");
    if (s != null) {
      s.visible = true;
    }
  }
  onSearchInputEvent(e) {
    let t = e.target;
    if (t == null || this._mainContainer == null) return;
    if (e instanceof WindowKeyboardEvent) {
      if (e.keyCode === Keyboard.ENTER && t.text.length > 0) {
        this.performSearch(t.text);
      }
      return;
    }
    this._keyUpSearchTimer ??= new Timer(50, 1);
    this._keyUpSearchTimer.reset();
    this._keyUpSearchTimer.removeEventListener(TimerEvent.TIMER, this.onKeyUpSearchTimer);
    if (t.text.length >= 3) {
      this._keyUpSearchTimer.addEventListener(TimerEvent.TIMER, this.onKeyUpSearchTimer);
      this._keyUpSearchTimer.start();
    }
    let r = this._mainContainer.findChildByName("search.helper");
    if (r != null) {
      r.visible = t.text.length === 0;
    }
    let a = this._mainContainer.findChildByName("search.clear.icon");
    if (a != null) {
      a.assetUri = t.text.length > 0 ? "icons_close" : "common_small_pen";
    }
    if (t.text.length === 0) {
      this.onClearSearch();
    }
  }
  onKeyUpSearchTimer = __name(() => {
    this.performSearch(this._r06859b1836b24b());
  }, "onKeyUpSearchTimer");
  _r06859b1836b24b() {
    return this._mainContainer?.findChildByName("search.input")?.text ?? "";
  }
  performSearch(e, t = false) {
    this._keyUpSearchTimer?.stop();
    if (this._furnitureData == null || e == null || e.length === 0) return;
    let r = this.getCatalogState(this._catalogType);
    if (r?.catalogNavigator == null || r.catalogViewer == null || r.mainContainer == null) return;
    r._rdaeb5ced385e2f = false;
    this.ensureSearchEntries();
    let a = [];
    let s = [];
    let o = new Map();
    let d = HabboCatalog.normalizeSearchText(e);
    let c = StringUtil.toAlphaNumericLow(e, "tr");
    for (let l of this._searchEntries) {
      let f = l.furniData;
      if (
        (this._catalogType === CatalogType.BUILDER && !f.availableForBuildersClub) ||
        (this._catalogType === CatalogType.NORMAL && f.excludedFromDynamic) ||
        !HabboCatalog.matchesSearchEntry(l, d, c)
      )
        continue;
      let _ = this.createSearchResultOffer(l);
      if (_ != null) {
        this.addMatchingNodesForOffer(_.offerId, o);
        if (
          !HabboCatalog.isExcludedFromFurnitureSearchResults(f) &&
          (s.push(_), s.length >= HabboCatalog.MAX_SEARCH_RESULTS_LENGTH)
        )
          break;
      } else if (this._catalogType === CatalogType.BUILDER && f.furniLine !== "") {
        let b = HabboCatalog.normalizeSearchText(f.furniLine);
        if (b.length > 0 && !a.includes(b)) {
          a.push(b);
        }
      }
    }
    this._localization?.registerParameter("catalog.search.results", "count", s.length.toString());
    this._localization?.registerParameter("catalog.search.results", "needle", e);
    let f = r.mainContainer.findChildByName(PageLocalization.HEADER_TITLE);
    if (f != null) {
      f.caption = "${catalog.search.header}";
    }
    r.catalogNavigator.deactivateCurrentNode();
    r.catalogViewer.showSearchResults(s, t);
    r.catalogNavigator.filter(d, a, o);
  }
  ensureSearchEntries() {
    if (this._searchEntriesDirty) {
      this._searchEntries = [];
      if (this._furnitureData != null)
        for (let e of this._furnitureData) {
          let t = HabboCatalog.resolveSearchProductCode(e);
          let r = "";
          if (this._productsReady && t.length > 0) {
            r = this.getProductData(t)?.name ?? "";
          }
          let a = [];
          let s = e.localizedName;
          let o = e._rbfe288ce7df3d7 === "tr";
          if (!o) {
            HabboCatalog.addSearchTerm(a, s);
          }
          if (o || e._r7a595823f57f08 !== s) {
            HabboCatalog.addSearchTerm(a, e._r7a595823f57f08);
          }
          HabboCatalog.addSearchTerm(a, r);
          let d = o ? StringUtil.toAlphaNumericLow(s, "tr") : "";
          this._searchEntries.push(new CatalogSearchEntry(e, a, t, d));
        }
      this._searchEntriesDirty = false;
    }
  }
  createSearchResultOffer(e) {
    let t = e.furniData;
    let r = HabboCatalog.NO_KNOWN_OFFER;
    let a = false;
    if (this._catalogType === CatalogType.BUILDER) {
      if (
        t.bcOfferId !== HabboCatalog.NO_KNOWN_OFFER &&
        this.currentCatalogNavigator?.getNodesByOfferId(t.bcOfferId, true) != null
      ) {
        r = t.bcOfferId;
      }
    } else {
      if (
        t.purchaseOfferId !== HabboCatalog.NO_KNOWN_OFFER &&
        this.currentCatalogNavigator?.getNodesByOfferId(t.purchaseOfferId, true) != null
      ) {
        r = t.purchaseOfferId;
      } else {
        if (
          t.rentOfferId !== HabboCatalog.NO_KNOWN_OFFER &&
          this.currentCatalogNavigator?.getNodesByOfferId(t.rentOfferId, true) != null
        ) {
          r = t.rentOfferId;
          a = true;
        }
      }
    }
    return r === HabboCatalog.NO_KNOWN_OFFER ? null : new FurnitureOffer(t, this, r, a, e.productCode);
  }
  addMatchingNodesForOffer(e, t) {
    let r = this.currentCatalogNavigator?.getNodesByOfferId(e, true) ?? null;
    if (r != null) for (let a of r) t.set(a.pageId, true);
  }
  static matchesSearchEntry(e, t, r) {
    if (e._rfec6300c003a9c.includes(r)) return true;
    for (let r of e.searchTerms) if (r.indexOf(t) >= 0) return true;
    return false;
  }
  static addSearchTerm(e, t) {
    let r = HabboCatalog.normalizeSearchText(t);
    if (r.length > 0 && !e.includes(r)) {
      e.push(r);
    }
  }
  static isExcludedFromFurnitureSearchResults(e) {
    return HabboCatalog.startsWith(e.className, "bc_");
  }
  static startsWith(e, t) {
    return e != null && e.indexOf(t) === 0;
  }
  static normalizeSearchText(e) {
    return e == null ? "" : e.toLocaleLowerCase();
  }
  static resolveSearchProductCode(e) {
    return HabboCatalog.SEARCH_PRODUCT_CODE_OVERRIDES[e.className] ?? e.className;
  }
  onCatalogIndex = __name((e) => {
    let t = this.getCatalogState(e.catalogType);
    if (t?.catalogNavigator == null || e.root == null) return;
    this._newAdditionsAvailable = e.newAdditionsAvailable;
    t.catalogNavigator.buildCatalogIndex(e.root);
    if (e.catalogType === this._catalogType) {
      t.catalogNavigator.showIndex();
    }
    let r = t._requestedPage;
    switch (r.requestType) {
      case RequestedPage.REQUEST_TYPE_NONE:
        if (
          this._newAdditionsAvailable &&
          this._newItemsNotificationEnabled &&
          !this.newAdditionsPageOpenDisabled &&
          e.catalogType === CatalogType.NORMAL
        ) {
          this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_NEW_ITEMS_SHOW));
          this.openCatalogPage(CatalogPageName.CATALOG_PAGE_NEW_ADDITIONS);
        } else {
          t.catalogNavigator.loadFrontPage();
        }
        break;
      case RequestedPage.REQUEST_TYPE_ID:
        t.catalogNavigator.openPageById(r.requestId, r.requestedOfferId);
        r.resetRequest();
        break;
      case RequestedPage.REQUEST_TYPE_NAME:
        t.catalogNavigator.openPage(r.requestName);
        r.resetRequest();
        break;
    }
  }, "onCatalogIndex");
  onCatalogPage = __name((e) => {
    let t = e.getParser();
    if (t == null) return;
    let r = this.getCatalogState(t.catalogType);
    if (r?.catalogViewer == null) return;
    let a = new PageLocalization(t.localization?.images.concat() ?? [], t.localization?.texts.concat() ?? []);
    let s = [];
    for (let o of t.offers) {
      let d = this.createOffer(o, t.catalogType);
      if (d != null) {
        s.push(d);
      }
    }
    if (t.frontPageItems.length > 0) {
      this.__frontPageItems = t.frontPageItems.slice();
    }
    if (r.lastPageRequestId === t.pageId) {
      r.catalogViewer.showCatalogPage(t.pageId, t.layoutCode, a, s, t.offerId, t.acceptSeasonCurrencyAsCredits);
    }
    if (this._recycler != null) {
      if (this.mainWindowVisible() && t.layoutCode === "recycler") {
        this._recycler.activate();
      }
      this.setupInventoryForRecycler(this._recycler.active && this.mainWindowVisible() && t.layoutCode === "recycler");
    }
    this.setCatalogBusy(t.catalogType, false);
  }, "onCatalogPage");
  onCatalogPublished = __name((e) => {
    if (e.newFurniDataHash !== "") {
      this._sessionDataManager.newFurniDataHash = e.newFurniDataHash;
    }
    this._furniDataRefreshNeeded = true;
    let t = this.mainWindowVisible();
    this.reset();
    if (t)
      this._windowManager?.alert(
        "${catalog.alert.published.title}",
        "${catalog.alert.published.description}",
        0,
        this.alertDialogEventProcessor,
      );
    else {
      let r =
        this._localization?.getLocalization("catalog.alert.published.description") ??
        "${catalog.alert.published.description}";
      this._notifications?.addItem(r, NotificationType.INFO, "if_icon_temp_png");
    }
  }, "onCatalogPublished");
  refreshFurniData() {
    this._sessionDataManager?.refreshFurniData();
    this._furniDataRefreshNeeded = false;
  }
  onCreditBalance = __name((e) => {
    let t = e.getParser().balance;
    let r = t !== this._purse.credits;
    this._purse.credits = t;
    this.updatePurse();
    if (!this._firstBalanceCredits && r && this._soundManager != null) {
      this._soundManager.playSound(HabboSoundTypesEnum.SOUND_CREDIT_BALANCE);
    }
    this._firstBalanceCredits = false;
    this.events.dispatchEvent?.(new PurseEvent(PurseEvent.CREDIT_BALANCE, this._purse.credits, 0));
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }, "onCreditBalance");
  onActivityPoints = __name((e) => {
    this._purse.activityPoints = new Map(e.points);
    this.updatePurse();
    for (let [t, r] of e.points) this.events.dispatchEvent?.(new PurseEvent(PurseEvent.ACTIVITY_POINT_BALANCE, r, t));
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }, "onActivityPoints");
  onActivityPointNotification = __name((e) => {
    let t = new Map(this._purse.activityPoints);
    t.set(e.type, e.amount);
    this._purse.activityPoints = t;
    this.updatePurse();
    if (this._soundManager != null && e.type === ActivityPointTypeEnum.DUCKET) {
      this._soundManager.playSound(HabboSoundTypesEnum.SOUND_DUCKET_BALANCE);
    }
    this.events.dispatchEvent?.(new PurseEvent(PurseEvent.ACTIVITY_POINT_BALANCE, e.amount, e.type));
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }, "onActivityPointNotification");
  onSubscriptionInfo = __name((e) => {
    let t = e.getParser();
    this._purse.clubDays = t.daysToPeriodEnd;
    this._purse.clubPeriods = t.periodsSubscribedAhead;
    this._purse.isVIP = t.isVIP;
    this._purse.pastClubDays = t.pastClubDays;
    this._purse.pastVipDays = t.pastVipDays;
    this._purse.minutesUntilExpiration = t.minutesUntilExpiration;
    this._purse.minutesSinceLastModified = t.minutesSinceLastModified;
    this.updatePurse();
    if (this._vipPurchaseReturnPage != null) {
      let r = this._vipPurchaseReturnPage;
      this._vipPurchaseReturnPage = null;
      this.openCatalogPage(r);
    }
  }, "onSubscriptionInfo");
  onEmeraldBalance = __name((e) => {
    this._purse.emeraldBalance = e.getParser().emeraldBalance;
  }, "onEmeraldBalance");
  onSilverBalance = __name((e) => {
    this._purse.silverBalance = e.getParser().silverBalance;
  }, "onSilverBalance");
  onGiftWrappingConfiguration = __name((e) => {
    this._giftWrappingConfiguration = new GiftWrappingConfiguration(e);
  }, "onGiftWrappingConfiguration");
  onGiftReceiverNotFound = __name((e) => {
    this._confirmationDialog?.receiverNotFound();
  }, "onGiftReceiverNotFound");
  onNotEnoughBalance = __name((e) => {
    let t = e.getParser();
    if (t.notEnoughCredits) {
      this.showNotEnoughCreditsAlert();
    } else {
      if (t.notEnoughActivityPoints) {
        this.showNotEnoughActivityPointsAlert(t.activityPointType);
      }
    }
    this._confirmationDialog?.notEnoughCredits();
  }, "onNotEnoughBalance");
  onPurchaseError = __name((e) => {
    let t = e.getParser().errorCode;
    let r = t > 0 ? `\${catalog.alert.purchaseerror.description.${t}}` : "${catalog.alert.purchaseerror.description}";
    this._windowManager?.alert("${catalog.alert.purchaseerror.title}", r, 0, this.alertDialogEventProcessor);
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
  }, "onPurchaseError");
  onPurchaseNotAllowed = __name((e) => {
    let t = "${catalog.alert.purchasenotallowed.unknown.description}";
    switch (e.getParser().errorCode) {
      case 1:
        t = "${catalog.alert.purchasenotallowed.hc.description}";
        break;
    }
    this._windowManager?.alert("${catalog.alert.purchasenotallowed.title}", t, 0, this.alertDialogEventProcessor);
  }, "onPurchaseNotAllowed");
  onPurchaseOK = __name((e) => {
    let r = e.getParser().offer?.localizationId ?? "";
    if (r !== "") {
      this.events.dispatchEvent?.(new CatalogFurniPurchaseEvent(r));
    }
    if (this._confirmationDialog != null) {
      if (!this._isPlacingFurni && !this._confirmationDialog.isGiftPurchase()) {
        let a = this._confirmationDialog.getIconWrapper();
        if (a?.bitmap != null) {
          let s = new FlashPoint();
          a.getGlobalPosition(s);
          let o = HabboToolbarIconEnum.INVENTORY;
          if (this._confirmationDialog.productType === ProductTypeEnum.PRODUCT_TYPE_EFFECT) {
            o = HabboToolbarIconEnum.MEMENU;
          }
          this._toolbar?.createTransitionToIcon(o, a.bitmap.clone(), s.x, s.y);
        }
      }
      this._confirmationDialog.ltdRaffleEnded();
      this._confirmationDialog.dispose();
    }
    this._confirmationDialog = null;
  }, "onPurchaseOK");
  onVoucherRedeemOk = __name((e) => {
    let t = "${catalog.alert.voucherredeem.ok.description}";
    if (e.productName !== "") {
      let r = "catalog.alert.voucherredeem.ok.description.furni";
      this._localization?.registerParameter(r, "productName", e.productName);
      this._localization?.registerParameter(r, "productDescription", e.productDescription);
      t = `\${${r}}`;
    }
    this._windowManager?.alert("${catalog.alert.voucherredeem.ok.title}", t, 0, this.alertDialogEventProcessor);
  }, "onVoucherRedeemOk");
  onVoucherRedeemError = __name((e) => {
    let t = `\${catalog.alert.voucherredeem.error.description.${e.errorCode}}`;
    this._windowManager?.alert("${catalog.alert.voucherredeem.error.title}", t, 0, this.alertDialogEventProcessor);
  }, "onVoucherRedeemError");
  onPublicMarketPlaceOffers = __name((e) => {
    this._marketPlace?.onOffers(e);
  }, "onPublicMarketPlaceOffers");
  onMarketPlaceOwnOffers = __name((e) => {
    this._marketPlace?.onOwnOffers(e);
  }, "onMarketPlaceOwnOffers");
  onMarketPlaceBuyResult = __name((e) => {
    this._marketPlace?.onBuyResult(e);
  }, "onMarketPlaceBuyResult");
  onMarketPlaceCancelResult = __name((e) => {
    this._marketPlace?.onCancelResult(e);
  }, "onMarketPlaceCancelResult");
  onMarketPlaceCancelAllResult = __name((e) => {
    this._marketPlace?.onCancelAllResult(e);
  }, "onMarketPlaceCancelAllResult");
  onMarketPlaceClearOwnHistoryResult = __name((e) => {
    this._marketPlace?.onClearOwnHistoryResult(e);
  }, "onMarketPlaceClearOwnHistoryResult");
  onMarketplaceConfiguration = __name((e) => {
    if (this._marketPlace != null) {
      this._marketPlace.averagePricePeriod = e.getParser().averagePricePeriod;
    }
  }, "onMarketplaceConfiguration");
  onNftMarketplaceItemStats = __name((e) => {
    let t = e.getParser();
    if (t == null) return;
    let r = new MarketplaceItemStats();
    r.averagePrice = t.averagePrice;
    r.offerCount = t.offerCount;
    r.historyLength = t.historyLength;
    r.dayOffsets = t.dayOffsets ?? [];
    r.averagePrices = t.averagePrices ?? [];
    r.soldAmounts = t.soldAmounts ?? [];
    r.lowestCurrentPrice = t.lowestCurrentPrice;
    r.suggestedPrice = t.suggestedPrice;
    this._marketPlace?.setNftItemStats(r);
  }, "onNftMarketplaceItemStats");
  onMarketplaceItemStats = __name((e) => {
    let t = e.getParser();
    let r = new MarketplaceItemStats();
    r.averagePrice = t.averagePrice;
    r.offerCount = t.offerCount;
    r.historyLength = t.historyLength;
    r.dayOffsets = t.dayOffsets;
    r.averagePrices = t.averagePrices;
    r.soldAmounts = t.soldAmounts;
    r.furniCategoryId = t.furniCategoryId;
    r.furniTypeId = t.furniTypeId;
    r.lowestCurrentPrice = t.lowestCurrentPrice;
    r.suggestedPrice = t.suggestedPrice;
    if (this._marketPlace) {
      this._marketPlace.itemStats = r;
    }
  }, "onMarketplaceItemStats");
  onMarketPlaceOffers = __name((e) => {
    this._clubBuyController?.onOffers(e.getParser());
  }, "onMarketPlaceOffers");
  onClubExtendOffer = __name((e) => {
    this._clubExtendController?.onOffer(e);
  }, "onClubExtendOffer");
  onClubGiftInfo = __name((e) => {
    let t = e.getParser();
    let r = [];
    for (let a of t.offers) {
      let s = this.createOffer(a);
      if (s != null) {
        r.push(s);
      }
    }
    this._clubGiftController?.setInfo(t.daysUntilNextGift, t.giftsAvailable, r, t.giftData);
  }, "onClubGiftInfo");
  onGuildMemberships = __name((e) => {
    this._groupMembershipsController?.onGuildMembershipsMessageEvent(e);
  }, "onGuildMemberships");
  onBuildersClubSubscriptionStatus = __name((e) => {
    let t = e.getParser();
    this._builderFurniLimit = t.furniLimit;
    this._builderMaxFurniLimit = t._maxFurniLimit;
    this._builderSecondsLeft = t.secondsLeft;
    this._builderMembershipUpdateTime = getTimer();
    this._builderSecondsLeftWithGrace = t._secondsLeftWithGrace;
    if (ExternalInterface.available) {
      ExternalInterface.call("FlashExternalInterface.updateBuildersClub", this._builderSecondsLeft > 0);
    }
    this.dispatchBuilderSubscriptionUpdatedToCatalogPages();
    this.refreshBuilderStatus();
  }, "onBuildersClubSubscriptionStatus");
  onBuildersClubFurniCount = __name((e) => {
    this._builderFurniCount = e.getParser().furniCount;
    this.dispatchBuilderSubscriptionUpdatedToCatalogPages();
    this.refreshBuilderStatus();
  }, "onBuildersClubFurniCount");
  onProductOffer = __name((e) => {
    let r = e.getParser().offerData;
    let a = r?.products?.[0] ?? null;
    if (r == null || a == null) return;
    if (a.uniqueLimitedItem) {
      this._catalogViewer?.currentPage?.updateLimitedItemsLeft(r.offerId, a.uniqueLimitedItemsLeft);
    }
    let s = this.createOffer(r);
    if (!(s == null || this._catalogViewer?.currentPage == null)) {
      s.page = this._catalogViewer.currentPage;
      this._catalogViewer.currentPage.dispatchWidgetEvent(new SelectProductEvent(s));
      if (s.product?.productType === ProductTypeEnum.PRODUCT_TYPE_ITEM) {
        this._catalogViewer.currentPage.dispatchWidgetEvent(new SetExtraPurchaseParameterEvent(s.product.extraParam));
      }
      if (this._isPlacingFurni && this._offerInFurniPlacing != null) {
        this._offerInFurniPlacing = s;
      }
    }
  }, "onProductOffer");
  onNftStorePurchase = __name((e) => {
    if (e.getParser().result === 1)
      this._windowManager?.alert("${catalog.alert.purchaseerror.title}", "${notification.nft.purchase.error}", 0, null);
    else {
      let a = (this._confirmationDialog?.getNftImage() ?? null)?.productInfo ?? null;
      let s = a != null ? (this._collectiblesController?.getProductName(a) ?? "unknown") : "unknown";
      let o =
        this._localization?.getLocalizationWithParams("notifications.text.purchase.ok", "", "productName", s) ??
        `Purchased ${s}`;
      this._notifications?.addItem(o, NotificationType.INFO, "icon_curator_stamp_large_png");
    }
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
  }, "onNftStorePurchase");
  onLtdRaffleEntered = __name((e) => {
    this._confirmationDialog?.ltdRaffleStarted();
  }, "onLtdRaffleEntered");
  onLtdRaffleResult = __name((e) => {
    this._confirmationDialog?.ltdRaffleEnded();
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
    let t = `notification.raffle.${e.getParser().hasWon ? "won" : "lost"}`;
    let r = this._localization?.getLocalization(t, t) ?? t;
    this._notifications?.addItem(r, NotificationType.LTD);
  }, "onLtdRaffleResult");
  onApproveNameResult = __name((e) => {
    if (this._catalogViewer == null) return;
    let t = e.getParser();
    this._catalogViewer.dispatchWidgetEvent(new CatalogWidgetApproveNameResultEvent(t.result, t.nameValidationInfo));
  }, "onApproveNameResult");
  onSellablePalettes = __name((e) => {
    let t = e.getParser();
    this._sellablePetPalettes.remove(t.productCode);
    let r = t.sellablePalettes;
    if (r.length !== 0) {
      this._sellablePetPalettes.add(t.productCode, r.slice());
      this._catalogViewer?.dispatchWidgetEvent(new CatalogWidgetSellablePetPalettesEvent(t.productCode, r.slice()));
    }
  }, "onSellablePalettes");
  onBundleDiscountRulesetMessageEvent = __name((e) => {
    this._bundleDiscountRuleset = e.getParser().bundleDiscountRuleset;
    this._utils.resolveBundleDiscountFlatPriceSteps();
  }, "onBundleDiscountRulesetMessageEvent");
  onLimitedEditionSoldOut = __name((e) => {
    this._windowManager?.alert(
      "${catalog.alert.limited_edition_sold_out.title}",
      "${catalog.alert.limited_edition_sold_out.message}",
      0,
      this.alertDialogEventProcessor,
    );
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
  }, "onLimitedEditionSoldOut");
  onRecyclerStatus = __name((e) => {
    let t = e.getParser();
    if (!(t == null || this._recycler == null)) {
      this._recycler.setSystemStatus(t.recyclerStatus, t.recyclerTimeoutSeconds);
    }
  }, "onRecyclerStatus");
  onRecyclerFinished = __name((e) => {
    let t = e.getParser();
    if (!(t == null || this._recycler == null)) {
      this._recycler.setFinished(t.recyclerFinishedStatus, t.prizeId);
    }
  }, "onRecyclerFinished");
  onRecyclerPrizes = __name((e) => {
    let t = e.getParser();
    if (!(t == null || this._recycler == null)) {
      this._recycler.storePrizeTable(t.prizeLevels);
    }
  }, "onRecyclerPrizes");
  onSnowWarGameTokenOffer = __name((e) => {
    let t = e.getParser();
    this._snowWarTokensOffer = null;
    this._snowWarTokensOffer2 = null;
    this._snowWarTokensOffer3 = null;
    for (let r of t.offers) {
      let a = new GameTokensOffer(
        r.offerId,
        r.localizationId,
        r.priceInCredits,
        r.priceInActivityPoints,
        r.activityPointType,
      );
      switch (r.localizationId) {
        case HabboCatalog.GET_SNOWWAR_TOKENS:
          this._snowWarTokensOffer = a;
          break;
        case HabboCatalog.GET_SNOWWAR_TOKENS2:
          this._snowWarTokensOffer2 = a;
          break;
        case HabboCatalog.GET_SNOWWAR_TOKENS3:
          this._snowWarTokensOffer3 = a;
          break;
      }
    }
  }, "onSnowWarGameTokenOffer");
  onWindowClose = __name(() => {
    this.hideMainWindow();
  }, "onWindowClose");
  onRoomSessionEvent = __name((e) => {
    switch (e.type) {
      case RoomSessionEvent.STARTED:
        this._currentRoomSession = e.session;
        this._privateRoomSessionActive = e.session.isPrivateRoom;
        this._recycler?.setRoomSessionActive(true);
        break;
      case RoomSessionEvent.ENDED:
        this._currentRoomSession = null;
        this._privateRoomSessionActive = false;
        this._recycler?.setRoomSessionActive(false);
        break;
      default:
        break;
    }
    this.dispatchRoomChangedToCatalogPages();
  }, "onRoomSessionEvent");
  onObjectPlaceOnUser = __name((e) => {
    if (!this._isPlacingFurni || e.type !== RoomEngineObjectEvent.PLACED_ON_USER) return;
    let r =
      (this._roomSessionManager?.getSession(e.roomId) ?? null)?.userDataManager.getUserDataByIndex(e.objectId)?.name ??
      null;
    this._offerPlacingCallbackReceiver?.onDragAndDropDone(true, r);
    this.resetObjectMover(false);
  }, "onObjectPlaceOnUser");
  onObjectPlacedInRoom = __name((e) => {
    if (
      !this._isPlacingFurni ||
      e.type !== RoomEngineObjectEvent.PLACED ||
      e.placementSource !== RoomObjectPlacementSource.CATALOG
    )
      return;
    this.resetPlacedOfferData(true);
    if (this._offerInFurniPlacing == null || this._offerInFurniPlacing.disposed) {
      this.resetObjectMover();
      return;
    }
    let t = this._offerInFurniPlacing;
    let r = t.product;
    let a = this._offerPlacingCallbackReceiver;
    let s = e.placedInRoom;
    if (e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM)
      switch (t.product?.furnitureData?.className ?? "") {
        case "floor":
        case "wallpaper":
        case "landscape":
          s = e.placedOnFloor || e.placedOnWall;
          break;
        default:
          s = e.placedInRoom;
          break;
      }
    if (!s) {
      this.resetObjectMover();
      return;
    }
    this._placedObjectPurchaseData = new PlacedObjectPurchaseData(
      e.roomId,
      e.objectId,
      e.category,
      e.wallLocation,
      e.x,
      e.y,
      e.direction,
      t,
    );
    a?.onDragAndDropDone(true, null);
    if (this._catalogType === CatalogType.NORMAL && r != null) {
      switch (e.category) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          this._roomEngine?.addObjectFurniture(
            e.roomId,
            e.objectId,
            r.productClassId,
            new Vector3d(e.x, e.y, e.z),
            new Vector3d(e.direction, 0, 0),
            0,
            new LegacyStuffData(),
          );
          break;
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          switch (r.furnitureData?.className) {
            case "floor":
            case "wallpaper":
            case "landscape":
              this.updateRoom(r.furnitureData.className, r.extraParam);
              break;
            default:
              this._roomEngine?.addObjectWallItem(
                e.roomId,
                e.objectId,
                r.productClassId,
                new Vector3d(e.x, e.y, e.z),
                new Vector3d(e.direction * 45, 0, 0),
                0,
                e.instanceData ?? "",
                0,
              );
              break;
          }
          break;
      }
      this._roomEngine
        ?.getRoomObject(e.roomId, e.objectId, e.category)
        ?.getModelController()
        .setNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER, 0.5);
    }
    if (this._catalogType === CatalogType.BUILDER) {
      let o = t.page?.pageId ?? -1;
      switch (
        (o === CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH &&
          (o = (this.currentCatalogNavigator?.getNodesByOfferId(t.offerId, true) ?? null)?.[0]?.pageId ?? o),
        e.category)
      ) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          this.send(
            new BuildersClubPlaceRoomItemMessageComposer(
              o,
              t.offerId,
              t.product?.extraParam ?? "",
              e.x,
              e.y,
              e.direction,
            ),
          );
          break;
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          this.send(
            new BuildersClubPlaceWallItemMessageComposer(o, t.offerId, t.product?.extraParam ?? "", e.wallLocation),
          );
          break;
      }
      if (this._keepPlacingAfterPurchase) {
        this.requestSelectedItemToMover(a, t, true);
      } else {
        this.toggleCatalog(CatalogType.BUILDER, false, true, "placement");
      }
    }
  }, "onObjectPlacedInRoom");
  onHabboToolbarEvent = __name((e) => {
    if (e.type === HabboToolbarEvent.TOOLBAR_CLICK)
      switch (e.iconId) {
        case HabboToolbarIconEnum.CATALOGUE:
          this.toggleCatalog(CatalogType.NORMAL);
          break;
        case HabboToolbarIconEnum.BUILDER:
          this.toggleCatalog(CatalogType.BUILDER);
          break;
      }
  }, "onHabboToolbarEvent");
  getBuilderFurniPlaceableStatus(e) {
    if (!e.isRoomOwner && e.isGuildRoom && !this.getBoolean("builders.club.furniture.placement.group.room.enabled"))
      return BuilderFurniPlaceableStatus.GUILD_ROOM;
    if (e.roomControllerLevel < RoomControllerLevelEnum.GUILD_ADMIN)
      return BuilderFurniPlaceableStatus.NOT_ROOM_OWNER_OR_GROUP_ADMIN;
    if (this.builderSecondsLeft <= 0 && this._roomEngine != null) {
      let t = this._roomEngine.getRoomObjectCount(e.roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
      for (let r = 0; r < t; r++) {
        let a = this._roomEngine.getRoomObjectWithIndex(e.roomId, r, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
        let s = a != null ? e.userDataManager.getUserDataByIndex(a.getId()) : null;
        if (
          s != null &&
          s.type === RoomObjectTypeEnum.OBJECT_TYPE_USER &&
          s.roomObjectId !== e.ownUserRoomId &&
          !s.isModerator
        )
          return BuilderFurniPlaceableStatus.VISITORS_IN_ROOM;
      }
    }
    return BuilderFurniPlaceableStatus.OKAY;
  }
  dispatchRoomChangedToCatalogPages() {
    for (let e of this._catalogStates?.values() ?? []) this.dispatchRoomChangedToCatalogPage(e);
  }
  dispatchRoomChangedToCatalogPage(e) {
    e?.catalogViewer?.currentPage?.dispatchWidgetEvent(new CatalogWidgetEvent(CatalogWidgetEventEnum.ROOM_CHANGED));
  }
  dispatchBuilderSubscriptionUpdatedToCatalogPages() {
    for (let e of this._catalogStates?.values() ?? [])
      e.catalogViewer?.currentPage?.dispatchWidgetEvent(
        new CatalogWidgetEvent(CatalogWidgetEventEnum.BUILDER_SUBSCRIPTION_UPDATED),
      );
  }
  refreshBuilderStatus() {
    if (this._localization == null) return;
    let e = this.builderSecondsLeft;
    let t = this.builderSecondsLeftWithGrace;
    if (this._isBuilderMember && e <= 0 && t > 0) {
      this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_BUILDER_MEMBERSHIP_IN_GRACE));
    } else {
      if (this._isBuilderInGrace && t <= 0) {
        this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_BUILDER_MEMBERSHIP_EXPIRED));
      }
    }
    this._isBuilderMember = e > 0;
    this._isBuilderInGrace = t > 0;
    let r = `builder.header.status.${this._isBuilderMember ? "member" : this._isBuilderInGrace ? "grace" : "trial"}`;
    let a = this._localization.getLocalization(r);
    this._localization.registerParameter("builder.header.title", "bcstatus", a);
    let s = this._isBuilderMember
      ? FriendlyTime.getFriendlyTime(this._localization, e)
      : this._isBuilderInGrace
        ? FriendlyTime.getFriendlyTime(this._localization, t)
        : a;
    this._localization.registerParameter(
      "builder.header.status.membership",
      "duration",
      `<font color="#ff8d00"><b>${s}</b></font>`,
    );
    this._localization.registerParameter(
      "builder.header.status.limit",
      "count",
      `<font color="#ff8d00"><b>${this._builderFurniCount}</b></font>`,
    );
    this._localization.registerParameter(
      "builder.header.status.limit",
      "limit",
      `<font color="#ff8d00"><b>${this._builderFurniLimit}</b></font>`,
    );
    this._builderMembershipDisplayUpdateTime = getTimer();
    for (let o of this._catalogStates?.values() ?? [])
      if (o.catalogType != null) {
        this.refreshCatalogWindowChrome(o.catalogType, o.mainContainer);
      }
  }
  alertDialogEventProcessor = __name((...e) => {
    e[0].dispose();
    this.resetPlacedOfferData();
  }, "alertDialogEventProcessor");
  noCreditsConfirmDialogEventProcessor = __name((...e) => {
    e[0].dispose();
    this.resetPlacedOfferData();
    if (e[1].type === WindowEvent.WINDOW_EVENT_OK) {
      HabboWebTools.openWebPageAndMinimizeClient(this.getProperty("web.shop.relativeUrl"));
    }
  }, "noCreditsConfirmDialogEventProcessor");
  noDucketsConfirmDialogEventProcessor = __name((...e) => {
    e[0].dispose();
    this.resetPlacedOfferData();
    if (e[1].type === WindowEvent.WINDOW_EVENT_OK) {
      let t = this.getProperty("link.format.duckets");
      if (t !== "") {
        this._windowManager?.alert(
          "${catalog.alert.external.link.title}",
          "${catalog.alert.external.link.desc}",
          0,
          this.onExternalLink,
        );
        HabboWebTools.navigateToURL(t, "habboMain");
      }
    }
  }, "noDucketsConfirmDialogEventProcessor");
  onExternalLink = __name((...e) => {
    e[0].dispose();
  }, "onExternalLink");
  resetObjectMover(e = true) {
    if (e && this._isPlacingFurni) {
      let t = this.getCatalogState(this._catalogType);
      this.showMainWindow(t);
      this.dispatchRoomChangedToCatalogPage(t);
    }
    this._isPlacingFurni = false;
    this._offerPlacingCallbackReceiver = null;
  }
  cancelFurniInMover() {
    if (this._offerInFurniPlacing != null) {
      this._roomEngine?.cancelRoomObjectInsert();
      this._isPlacingFurni = false;
      this._offerInFurniPlacing = null;
    }
  }
};
