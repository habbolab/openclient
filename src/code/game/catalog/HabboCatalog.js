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
  constructor(e, r = 0, t = null) {
    super(e, r, t);
    this.initFields();
    this._utils = new HabboCatalogUtils(this);
    this._videoOffers = new VideoOfferManager(this);
    this._collectorHub = {
      getProductName: __name((i) => this.getProductData(i.itemTypeId)?.name ?? i.itemTypeId, "getProductName"),
      getProductType: __name((i) => i.itemTypeId, "getProductType"),
      itemAddedToInventory: __name((i, s, o) => {}, "itemAddedToInventory"),
      itemRemovedFromInventory: __name((i, s, o) => {}, "itemRemovedFromInventory"),
    };
    this._earnings = new EarningsController(e, 0, t);
    this._clubCenter = new HabboClubCenter(e, 0, t);
    this._collectiblesController = new CollectiblesController(e, 0, t);
    this._specialItemsController = new SpecialItemsController(e, 0, t);
    this._collectorHub = this._collectiblesController;
    e.attachComponent?.(this._clubCenter, [new IIDHabboClubCenter()]);
    e.attachComponent?.(this._earnings, [new IIDVaultController()]);
    e.attachComponent?.(this._collectiblesController, [new IIDCollectiblesController()]);
    this._habbiconController = new HabbiconController(e, 0, t);
    e.attachComponent?.(this._habbiconController, [new IIDHabbiconController()]);
    e.attachComponent?.(this._specialItemsController, [new IIDSpecialItemsController()]);
    e.attachComponent(new CursedDragonAdoptionController(e, 0, t), [new IIDCursedDragonAdoptionController()]);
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
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionDataManager = e;
      }),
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
    let r = this.getProperty(`activitypoint.name.${e}`);
    return this._localization?.getLocalization(r, r) ?? r;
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
  openCatalogPage(e, r = null) {
    let t = r ?? CatalogType.NORMAL;
    this.toggleCatalog(t, true, false);
    let i = this.ensureCatalogState(t);
    if (!this._initialized || i.catalogNavigator == null || !i.catalogNavigator.initialized) {
      i._requestedPage.requestByName = e;
      return;
    }
    i.catalogNavigator.openPage(e);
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
  openCatalogPageById(e, r, t = null) {
    let i = t ?? CatalogType.NORMAL;
    let s = this.getCatalogState(i);
    if (this._initialized && s?.catalogNavigator?.initialized) {
      this.toggleCatalog(i, true, false);
      s.catalogViewer?.setForceRefresh();
      s.catalogNavigator.openPageById(e, r);
      return;
    }
    this.toggleCatalog(i);
    let o = this.ensureCatalogState(i);
    o._requestedPage.requestById = e;
    o._requestedPage.requestedOfferId = r;
  }
  openCatalogPageByOfferId(e, r = null) {
    let t = r ?? CatalogType.NORMAL;
    let i = this.getCatalogState(t);
    if (this._initialized && i?.catalogNavigator?.initialized) {
      this.toggleCatalog(t, true, false);
      i.catalogViewer?.setForceRefresh();
      i.catalogNavigator.openPageByOfferId(e);
      return;
    }
    this.toggleCatalog(t);
    let s = this.ensureCatalogState(t);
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
  loadCatalogPage(e, r, t) {
    let a = this.ensureCatalogState(t);
    a.lastPageRequestId = e;
    if (getPrivateMarketplacePage(e) != null) {
      this.setCatalogBusy(t, false);
      a.catalogViewer?.showCatalogPage(e, "marketplace_private", new PageLocalization([], []), [], -1, false);
      return;
    }
    this.setCatalogBusy(t, true);
    this.send(new GetCatalogPageComposer(e, r, t));
  }
  getProductData(e) {
    return this._sessionDataManager?.getProductData(e) ?? null;
  }
  getFurnitureData(e, r) {
    return this._sessionDataManager == null
      ? null
      : r === ProductTypeEnum.PRODUCT_TYPE_STUFF
        ? this._sessionDataManager.getFloorItemData(e)
        : r === ProductTypeEnum.PRODUCT_TYPE_ITEM
          ? this._sessionDataManager.getWallItemData(e)
          : null;
  }
  getFurnitureDataByName(e, r, t = 0) {
    return this._sessionDataManager == null
      ? null
      : r === ProductTypeEnum.PRODUCT_TYPE_STUFF
        ? this._sessionDataManager.getFloorItemDataByName(e)
        : r === ProductTypeEnum.PRODUCT_TYPE_ITEM
          ? this._sessionDataManager.getWallItemDataByName(e)
          : null;
  }
  displayProductIcon(e, r, t) {
    this._utils.displayProductIcon(e, r, t);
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
  getPublicMarketPlaceOffers(e, r, t, i, s = true, o = MarketplaceOfferSource.ALL) {
    this.send(new GetMarketplaceOffersMessageComposer(e, r, t, i, s, o));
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
  getMarketplaceItemStats(e, r, t = null) {
    this.send(new GetMarketplaceItemStatsComposer(e, r, t));
  }
  getHabboClubOffers(e) {
    this.send(new GetClubOffersMessageComposer(e));
  }
  getRoomAdsPurchaseInfo() {
    this.send(new GetRoomAdPurchaseInfoComposer());
  }
  purchaseProduct(e, r, t = "", i = 1) {
    let s = this._roomAdPurchaseData;
    if (s != null && s.offerId === r) {
      if (s.extended && s.expirationTime != null && s.expirationTime.getTime() < Date.now()) {
        s.extended = false;
      }
      this.send(
        new PurchaseRoomAdMessageComposer(e, r, s.flatId, s.name ?? "", s.extended, s.description, s.categoryId),
      );
      return;
    }
    this.send(new PurchaseFromCatalogComposer(e, r, t, i));
  }
  purchaseProductAsGift(e, r, t, i, s, o, d, c, f = false) {
    this.send(new PurchaseFromCatalogAsGiftComposer(e, r, t, i, s, o, d, c, f));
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
    let r = this.getGameTokensOffer(e);
    if (r != null) {
      this.showPurchaseConfirmation(r, -1, r.localizationId, 1, null);
      return;
    }
    this.send(new GetSnowWarGameTokensOfferComposer());
  }
  purchaseGameTokensOffer(e) {
    let r = this.getGameTokensOffer(e);
    if (r != null) {
      this.send(new PurchaseSnowWarGameTokensOfferComposer(r.offerId));
    }
  }
  purchaseMintTokens(e, r) {
    this.send(new PurchaseMintTokenMessageComposer(e, r));
  }
  purchaseNftOffer(e, r) {
    this.send(new NftStorePurchaseMessageComposer(e, r));
  }
  purchaseOffer(e, r = "", t = 1) {
    let o = (this.getCatalogNavigator(CatalogType.NORMAL)?.getNodesByOfferId(e, true) ?? null)?.[0]?.pageId ?? -1;
    if (o >= 0) {
      this.purchaseProduct(o, e, r, t);
    }
  }
  purchaseWillBeGift(e) {
    this._purchaseWillBeGift = e;
  }
  approveName(e, r) {
    this.send(new ApproveNameMessageComposer(e, r));
  }
  getSellablePetPalettes(e) {
    let r = this._sellablePetPalettes.getValue(e) ?? null;
    return r != null ? r.slice() : (this.send(new GetSellablePetPalettesComposer(e)), null);
  }
  rememberPageDuringVipPurchase(e) {
    let r = this.currentCatalogNavigator?.getNodeById(e) ?? null;
    this._vipPurchaseReturnPage = r?.pageName ?? "frontpage";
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
  showPurchaseConfirmation(e, r, t, i, s, o = null, d = true, c = null, f = null) {
    if (r === CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH) {
      let u = this.currentCatalogNavigator?.getNodesByOfferId(e.offerId, true)?.[0] ?? null;
      if (u != null) {
        r = u.pageId;
      }
    }
    if (this.isHabbiconOfferOwned(e)) {
      this.showHabbiconAlreadyOwnedAlert();
      return;
    }
    let l = this.multiplePurchaseEnabled
      ? this._utils.calculateBundlePrice(true, e.priceInCredits, i)
      : e.priceInCredits;
    let b = this.multiplePurchaseEnabled
      ? this._utils.calculateBundlePrice(true, e.priceInActivityPoints, i)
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
      this._confirmationDialog.showOffer(this, this._roomEngine, e, r, t, i, s, u, p, f);
    } else if (e instanceof ClubBuyOfferData) {
      if (r === -1) {
        let u = this.currentCatalogNavigator?.getNodeByName(CatalogPageName.CATALOG_PAGE_CLUB) ?? null;
        if (u != null) {
          r = u.pageId;
        }
      }
      if (r >= 0) {
        this._clubBuyController?.showConfirmation(e, r);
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
    let r = this.getActivityPointName(e);
    let t = this.localization.getLocalizationWithParams(
      "catalog.alert.notenough.activitypoints.title",
      "",
      "currencyname",
      r,
    );
    let i = this.localization.getLocalizationWithParams(
      "catalog.alert.notenough.activitypoints.description",
      "",
      "currencyname",
      r,
    );
    if (e === ActivityPointTypeEnum.DUCKET) {
      this._windowManager?.confirm(t, i, 0, this.noDucketsConfirmDialogEventProcessor);
    } else {
      this._windowManager?.alert(t, i, 0, this.alertDialogEventProcessor);
    }
  }
  setImageFromAsset(e, r, t) {
    if (r === "") return;
    let i = this.assets.getAssetByName(r);
    if (i?.content instanceof BitmapData) {
      if (e != null) {
        HabboCatalog.setElementImageCentered(e, i.content);
      }
      return;
    }
    let s = this.assets.loadAssetFromFile(r, new URLRequest(`${this.imageGalleryHost}${r}.png`), "image/png");
    if (t != null) {
      s.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, t);
    }
  }
  setLeftPaneVisibility(e) {
    let r = this._mainContainer?.findChildByName("navigationContainer");
    if (r != null) {
      r.visible = e;
    }
    let t = this._mainContainer?.findChildByName("searchContainer");
    if (t != null) {
      t.visible = e;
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
    let r = this._currentRoomSession;
    return (
      this.getBoolean("catalog.drag_and_drop") &&
      r != null &&
      (this._catalogViewer?.currentPage == null || this._catalogViewer.currentPage.allowDragging) &&
      ((this._catalogType === CatalogType.NORMAL &&
        (r.isRoomOwner || (r.isGuildRoom && r.roomControllerLevel >= RoomControllerLevelEnum.GUILD_MEMBER))) ||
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
    let r = this._currentRoomSession;
    return r == null ? BuilderFurniPlaceableStatus.NOT_IN_ROOM : this.getBuilderFurniPlaceableStatus(r);
  }
  canPlaceWithBC() {
    let e = this._currentRoomSession;
    return e == null ? false : this.getBuilderFurniPlaceableStatus(e) === BuilderFurniPlaceableStatus.OKAY;
  }
  requestSelectedItemToMover(e, r, t = false) {
    if (!this.isDraggable(r) || this._roomEngine == null || r.product == null) return;
    let i = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    switch (r.product.productType) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        i = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        i = RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM;
        break;
      default:
        return;
    }
    if (
      this._roomEngine.initializeRoomObjectInsert(
        RoomObjectPlacementSource.CATALOG,
        -r.offerId,
        i,
        r.product.productClassId,
        r.product.extraParam || null,
        r.page?.layoutCode === RecolorableFurnitureCatalogWidget.PAGE_LAYOUT
          ? RecolorableFurnitureCatalogWidget.createStuffData(r.product.extraParam)
          : null,
        -1,
        -1,
        null,
        t,
      )
    ) {
      this._offerInFurniPlacing = r;
      this._offerPlacingCallbackReceiver = e;
      this.hideMainWindow();
      this._isPlacingFurni = true;
      this._keepPlacingAfterPurchase = t;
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
      for (let r of this._catalogStates.values()) r.dispose();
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
  updateRoom(e, r) {
    let t = this._roomEngine;
    if (t == null) return;
    let i = t.activeRoomId;
    let s = t.getRoomStringValue(i, RoomObjectVariableEnum.ROOM_WALL_TYPE) || "101";
    let o = t.getRoomStringValue(i, RoomObjectVariableEnum.ROOM_FLOOR_TYPE) || "101";
    let d = t.getRoomStringValue(i, RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE) || "1.1";
    t.updateObjectRoom(i, e === "floor" ? r : o, e === "wallpaper" ? r : s, e === "landscape" ? r : d, true);
  }
  furniDataReady() {
    this._furnitureData = this._sessionDataManager?.getFurniData(this) ?? null;
    this._searchEntriesDirty = true;
    this._furniSearchIndex = null;
  }
  productDataReady() {
    this._productsReady = true;
    this._searchEntriesDirty = true;
    this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_INITIALIZED));
    if (this._pendingToggleType != null) {
      let e = this._pendingToggleType;
      let r = this._pendingToggleForceOpen;
      let t = this._pendingToggleShowFrontPage;
      this._pendingToggleType = null;
      this.toggleCatalog(e, r, t);
    }
  }
  update(e) {
    this._roomPreviewer?.updatePreviewRoomView();
    if (getTimer() - this._builderMembershipDisplayUpdateTime > 500) {
      let r = this.builderSecondsLeft;
      let t = this.builderSecondsLeftWithGrace;
      if ((r > -3 && r < 200) || (t > -3 && t < 200)) {
        this.refreshBuilderStatus();
      }
    }
  }
  linkReceived(e) {
    let r = e.split("/");
    if (!(r.length < 2))
      switch (r[1]) {
        case "open":
          if (r.length > 2) {
            this.openCatalogPage(r[2] ?? "");
          } else {
            this.openCatalog();
          }
          break;
        case "warehouse":
          if (r.length > 2) {
            this.openCatalogPage(r[2] ?? "", CatalogType.BUILDER);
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
  getProperty(e, r) {
    if (typeof r == "string") {
      let t = super.getProperty(e);
      return t.length > 0 ? t : r;
    }
    return super.getProperty(e, r ?? null);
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
  openRentConfirmationWindow(e, r, t = -1, i = -1, s = false) {
    this._rentConfirmationWindow ??= new RentConfirmationWindow(this);
    this._rentConfirmationWindow.show(e, r, t, i, s);
  }
  itemAddedToInventory(e, r, t) {
    if (
      this._placedObjectPurchaseData == null ||
      this._placedObjectPurchaseData.productClassId !== e ||
      this._placedObjectPurchaseData.roomId !== (this._roomEngine?.activeRoomId ?? 0)
    )
      return;
    let i = r;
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
          this.send(new RequestRoomPropertySet(i));
        }
        break;
      }
      case FurniCategory.WALL_PAPER: {
        let l =
          this._roomEngine?.getRoomStringValue(this._roomEngine.activeRoomId, RoomObjectVariableEnum.ROOM_WALL_TYPE) ??
          null;
        if (this._placedObjectPurchaseData.extraParameter !== l) {
          this.send(new RequestRoomPropertySet(i));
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
          this.send(new RequestRoomPropertySet(i));
        }
        break;
      }
      default:
        this.send(new PlaceObjectMessageComposer(i, s, o, d, c, f));
        break;
    }
    this.resetPlacedOfferData();
  }
  toggleCatalog(e, r = false, t = true) {
    if (
      !(this._sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false) &&
      !this.getBoolean("builders.club.enabled")
    ) {
      e = CatalogType.NORMAL;
    }
    this._keyUpSearchTimer?.stop();
    this.cancelFurniInMover();
    if (this._catalogStates == null && !this.initCatalog(e)) {
      this._pendingToggleType = e;
      this._pendingToggleForceOpen = r;
      this._pendingToggleShowFrontPage = t;
      return;
    }
    this._pendingToggleType = null;
    let i = this.getCatalogState(this._catalogType);
    let s = this.setActiveCatalogState(e);
    let o = this.mainWindowVisible();
    let d = i != null && i !== s;
    if (e === CatalogType.BUILDER) {
      this.send(new BuildersClubQueryFurniCountMessageComposer());
    }
    if (s.catalogNavigator == null || !s.catalogNavigator.initialized) {
      this.refreshCatalogIndex(e);
    }
    if (d && i != null && this.isMainWindowVisible(i)) {
      this.hideMainWindow(i, false);
    }
    if (!d && o && !r) {
      this.hideMainWindow(s, true);
    } else {
      if (!o || r || d) {
        if (this._newAdditionsAvailable) {
          this._newAdditionsAvailable = false;
          this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_NEW_ITEMS_HIDE));
          this.markNewAdditionPageOpened();
        }
        this.showMainWindow(s);
        if (t && s.catalogViewer?.currentPage == null && s.catalogNavigator?.initialized) {
          s.catalogNavigator.showIndex();
          s.catalogNavigator.loadFrontPage();
        } else {
          if (s.catalogViewer?.currentPage != null) {
            this.dispatchRoomChangedToCatalogPage(s);
          }
        }
      }
    }
    if (this.mainWindowVisible() && this._mainContainer != null) {
      this._mainContainer.activate();
      this.focusSearchInput(this._mainContainer);
    }
    this.refreshCatalogWindowChrome(e, s.mainContainer);
    this.refreshBuilderStatus();
    if (this.mainWindowVisible() && this._recycler != null && this.getCurrentLayoutCode() === "recycler") {
      this._recycler.activate();
    } else {
      if (
        !this.mainWindowVisible() &&
        this._recycler != null &&
        i?.catalogViewer?.getCurrentLayoutCode() === "recycler"
      ) {
        this._recycler.cancel();
      }
    }
    if (this._recycler != null) {
      this.setupInventoryForRecycler(this._recycler.active && this.mainWindowVisible());
    }
  }
  static setElementImageCentered(e, r) {
    let t = e;
    if (t != null) {
      if (t.bitmap == null) {
        t.bitmap = new BitmapData(e.width, e.height, true, 16777215);
      }
      t.bitmap.fillRect(t.bitmap.rect, 16777215);
      t.bitmap.copyPixels(
        r,
        r.rect,
        new FlashPoint((e.width - r.width) / 2, (e.height - r.height) / 2),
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
    let r = this._catalogStates?.get(e) ?? null;
    if (r != null) return r;
    let t = new CatalogWindowState(e);
    t.mainContainer = this.createMainWindow(e);
    if (t.mainContainer != null) {
      if (e === CatalogType.BUILDER) {
        t.mainContainer.height += 15;
      }
      t.catalogNavigator = new CatalogNavigator(this, t.mainContainer, e);
      t.catalogViewer = new CatalogViewer(this, t.mainContainer.findChildByName("layoutContainer"), e);
      this.setElementImageForContainer(t.mainContainer, "creditsIcon", "purse_coins_small");
      this.setElementImageForContainer(t.mainContainer, "pixelsIcon", "purse_pixels_small");
      this.setElementImageForContainer(t.mainContainer, "clubIcon", "purse_club_small");
    }
    this._catalogStates ??= new Map();
    this._catalogStates.set(e, t);
    if (t.catalogNavigator != null) {
      this._catalogNavigators.set(e, t.catalogNavigator);
    }
    return t;
  }
  createMainWindow(e) {
    let r = this.getCatalogWindowAssetName(e);
    let t = this.assets.getAssetByName(r);
    if (t?.content == null || this._windowManager == null) return null;
    let i = this._windowManager.buildFromXML(t.content, HabboCatalog.DESKTOP_WINDOW_LAYER);
    if (i == null) return null;
    let s = Array.isArray(i.tags) ? i.tags.slice() : [];
    if (!s.includes("habbo_catalog")) {
      s.push("habbo_catalog");
    }
    i.tags = s;
    i.position = this._storedWindowPosition.clone();
    i.visible = false;
    i.addEventListener(WindowEvent.WINDOW_EVENT_RELOCATE, this.onMainWindowRelocate);
    if (i.parent != null) {
      i.parent.removeChild(i);
    }
    (i.findChildByName("titlebar_close_button") ?? i.findChildByTag("close"))?.addEventListener(
      WindowMouseEvent.CLICK,
      () => this.onWindowClose(),
    );
    let d = i.findChildByName("search.input");
    if (d != null) {
      d.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onSearchInputEvent);
      d.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onSearchInputEvent);
      d.setSelection(0, d.text.length);
      i.findChildByName("clear_search_button")?.addEventListener(WindowMouseEvent.CLICK, this.onClearSearch);
    }
    this.refreshCatalogWindowChrome(e, i);
    return i;
  }
  createRecycler() {
    this._recycler = new RecyclerLogic(this, this._windowManager);
  }
  showMainWindow(e = null) {
    e ??= this.getCatalogState(this._catalogType);
    !(this._windowManager == null || e?.mainContainer == null || e.mainContainer.parent != null) &&
      (this.applyCatalogWindowPosition(e.mainContainer),
      (e.mainContainer.visible = true),
      this._windowManager.getDesktop(HabboCatalog.DESKTOP_WINDOW_LAYER)?.addChild(e.mainContainer));
  }
  hideMainWindow(e = null, r = true) {
    e ??= this.getCatalogState(this._catalogType);
    !(this._windowManager == null || e?.mainContainer == null || e.mainContainer.parent == null) &&
      (this._doNotCloseAfterVipPurchase ||
        (this.storeCatalogWindowPosition(e.mainContainer),
        (e.mainContainer.visible = false),
        this._windowManager.getDesktop(HabboCatalog.DESKTOP_WINDOW_LAYER)?.removeChild(e.mainContainer),
        r && e.catalogViewer?.closeCurrentPage()),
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
    let r = this.ensureCatalogState(e);
    this._mainContainer = r.mainContainer;
    this._catalogViewer = r.catalogViewer;
    return r;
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
  onMainWindowRelocate = __name((e) => {
    if (!this._syncingWindowPositions) {
      this.storeCatalogWindowPosition(e.target);
    }
  }, "onMainWindowRelocate");
  setCatalogWindowPosition(e, r) {
    if (!(e == null || r == null || (e.x === r.x && e.y === r.y))) {
      this._syncingWindowPositions = true;
      e.position = r.clone();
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
  createOffer(e, r = this._catalogType) {
    let t = [];
    let i = this.getProductData(e.localizationId);
    for (let o of e.products) {
      let d = this.getFurnitureData(o.furniClassId, o.productType);
      t.push(
        new Product(
          o.productType,
          o.furniClassId,
          o.extraParam,
          this.getProductCountOverride(e.localizationId, d, o.productCount),
          i,
          d,
          this,
          o.uniqueLimitedItem,
          o.uniqueLimitedItemSeriesSize,
          o.uniqueLimitedItemsLeft,
        ),
      );
    }
    if (t.length === 0 && !HabboCatalogUtils.buildersClub(e.localizationId)) return null;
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
      t,
      e.bundlePurchaseAllowed,
      this,
    );
    return s.productContainer != null && this.isOfferCompatibleWithCatalogType(s, r) ? s : (s.dispose(), null);
  }
  isOfferCompatibleWithCatalogType(e, r) {
    return (
      r === CatalogType.NORMAL ||
      (e.pricingModel !== Offer.PRICING_MODEL_BUNDLE && e.pricingModel !== Offer.PRICING_MODEL_MULTI)
    );
  }
  getProductCountOverride(e, r, t) {
    return (e === "wf_storage_furni_bd" && r?.className === "wf_storage_furni1") ||
      (e === "wf_storage_coins_bd" && r?.className === "wf_storage_coins2")
      ? 5
      : t;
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
    for (let r of this._catalogStates?.values() ?? []) {
      let t = r.mainContainer;
      if (t == null) continue;
      let i = t.findChildByName("clubText");
      if (i != null) {
        i.caption = this._localization.getLocalization(e);
      }
      let s = t.findChildByName("clubIcon");
      if (s != null) {
        s.style = this._purse.isVIP ? 20 : 19;
      }
    }
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }
  setElementImage(e, r) {
    this.setElementImageForContainer(this._mainContainer, e, r);
  }
  setElementImageForContainer(e, r, t) {
    let i = e?.findChildByName(r);
    let s = this.assets.getAssetByName(t);
    if (i != null && s?.content instanceof BitmapData) {
      HabboCatalog.setElementImageCentered(i, s.content);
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
    let r = e.findChildByName("search.input");
    if (r != null) {
      r.focus();
      r.setSelection(0, r.text.length);
    }
  }
  setCatalogBusy(e, r) {
    let t = this.getCatalogState(e)?.mainContainer ?? null;
    if (t == null) return;
    t.caption = r ? "${generic.loading}" : e === CatalogType.NORMAL ? "${catalog.title}" : "${builder.catalog.title}";
    let i = t.findChildByName("search_waiting_for_results_mask");
    if (i != null) {
      i.visible = r;
    }
  }
  refreshCatalogWindowChrome(e, r) {
    if (r == null) return;
    let t = e === CatalogType.NORMAL;
    r.color = t ? 4296112 : 16758076;
    r.caption = t ? "${catalog.title}" : "${builder.catalog.title}";
    let i = r.findChildByName("catalog.header.background.border");
    if (i != null) {
      i.color = t ? 4281819765 : 4283320388;
    }
    let s = r.findChildByName("catalog.header.background.body");
    if (s != null) {
      s.color = t ? 4279123794 : 4281149220;
    }
    let o = r.findChildByName("catalog.mode.header");
    if (o != null) {
      o.visible = t;
    }
    let d = r.findChildByName("builder.mode.header");
    if (d != null) {
      d.visible = !t;
    }
  }
  onClearSearch = __name((e = null) => {
    let r = this._mainContainer?.findChildByName("search.input");
    if (r == null || this._mainContainer == null) return;
    this._keyUpSearchTimer?.stop();
    r.text = "";
    r.setSelection(0, r.text.length);
    r.focus();
    let t = this._mainContainer.findChildByName("search.clear.icon");
    if (t != null) {
      t.assetUri = "common_small_pen";
    }
    let a = this._catalogViewer?.previousPageId ?? 0;
    if (a > 0 || getPrivateMarketplacePage(a) != null) {
      this.currentCatalogNavigator?.openPageById(a, -1);
    }
    let i = this._mainContainer.findChildByName("search.helper");
    if (i != null) {
      i.visible = true;
    }
  }, "onClearSearch");
  onSearchInputEvent = __name((e) => {
    let r = e.target;
    if (r == null || this._mainContainer == null) return;
    if (e instanceof WindowKeyboardEvent) {
      if (e.keyCode === Keyboard.ENTER && r.text.length > 0) {
        this.performSearch(r.text);
      }
      return;
    }
    this._keyUpSearchTimer ??= new Timer(50, 1);
    this._keyUpSearchTimer.reset();
    this._keyUpSearchTimer.removeEventListener(TimerEvent.TIMER, this.onKeyUpSearchTimer);
    if (r.text.length >= 3) {
      this._keyUpSearchTimer.addEventListener(TimerEvent.TIMER, this.onKeyUpSearchTimer);
      this._keyUpSearchTimer.start();
    }
    let t = this._mainContainer.findChildByName("search.helper");
    if (t != null) {
      t.visible = r.text.length === 0;
    }
    let i = this._mainContainer.findChildByName("search.clear.icon");
    if (i != null) {
      i.assetUri = r.text.length > 0 ? "icons_close" : "common_small_pen";
    }
    if (r.text.length === 0) {
      this.onClearSearch();
    }
  }, "onSearchInputEvent");
  onKeyUpSearchTimer = __name((e) => {
    let r = this._mainContainer?.findChildByName("search.input");
    if (r != null) {
      this.performSearch(r.text);
    }
  }, "onKeyUpSearchTimer");
  performSearch(e) {
    this._keyUpSearchTimer?.stop();
    if (this._furnitureData == null || e == null || e.length === 0) return;
    let r = this.getCatalogState(this._catalogType);
    if (r?.catalogNavigator == null || r.catalogViewer == null || r.mainContainer == null) return;
    this.ensureSearchEntries();
    let t = [];
    let i = [];
    let s = new Map();
    let o = HabboCatalog.normalizeSearchText(e);
    for (let c of this._searchEntries) {
      let f = c.furniData;
      if (
        (this._catalogType === CatalogType.BUILDER && !f.availableForBuildersClub) ||
        (this._catalogType === CatalogType.NORMAL && f.excludedFromDynamic) ||
        !HabboCatalog.matchesSearchEntry(c, o)
      )
        continue;
      let l = this.createSearchResultOffer(c);
      if (l != null) {
        this.addMatchingNodesForOffer(l.offerId, s);
        if (
          !HabboCatalog.isExcludedFromFurnitureSearchResults(f) &&
          (i.push(l), i.length >= HabboCatalog.MAX_SEARCH_RESULTS_LENGTH)
        )
          break;
      } else if (this._catalogType === CatalogType.BUILDER && f.furniLine !== "") {
        let b = HabboCatalog.normalizeSearchText(f.furniLine);
        if (b.length > 0 && !t.includes(b)) {
          t.push(b);
        }
      }
    }
    this._localization?.registerParameter("catalog.search.results", "count", i.length.toString());
    this._localization?.registerParameter("catalog.search.results", "needle", e);
    let d = r.mainContainer.findChildByName(PageLocalization.HEADER_TITLE);
    if (d != null) {
      d.caption = "${catalog.search.header}";
    }
    r.catalogNavigator.deactivateCurrentNode();
    r.catalogViewer.showSearchResults(i);
    r.catalogNavigator.filter(o, t, s);
  }
  ensureSearchEntries() {
    if (this._searchEntriesDirty) {
      this._searchEntries = [];
      if (this._furnitureData != null)
        for (let e of this._furnitureData) {
          let r = HabboCatalog.resolveSearchProductCode(e);
          let t = "";
          if (this._productsReady && r.length > 0) {
            t = this.getProductData(r)?.name ?? "";
          }
          let i = [];
          HabboCatalog.addSearchTerm(i, e.localizedName);
          HabboCatalog.addSearchTerm(i, t);
          this._searchEntries.push(new CatalogSearchEntry(e, i, r));
        }
      this._searchEntriesDirty = false;
    }
  }
  createSearchResultOffer(e) {
    let r = e.furniData;
    let t = HabboCatalog.NO_KNOWN_OFFER;
    let i = false;
    if (this._catalogType === CatalogType.BUILDER) {
      if (
        r.bcOfferId !== HabboCatalog.NO_KNOWN_OFFER &&
        this.currentCatalogNavigator?.getNodesByOfferId(r.bcOfferId, true) != null
      ) {
        t = r.bcOfferId;
      }
    } else {
      if (
        r.purchaseOfferId !== HabboCatalog.NO_KNOWN_OFFER &&
        this.currentCatalogNavigator?.getNodesByOfferId(r.purchaseOfferId, true) != null
      ) {
        t = r.purchaseOfferId;
      } else {
        if (
          r.rentOfferId !== HabboCatalog.NO_KNOWN_OFFER &&
          this.currentCatalogNavigator?.getNodesByOfferId(r.rentOfferId, true) != null
        ) {
          t = r.rentOfferId;
          i = true;
        }
      }
    }
    return t === HabboCatalog.NO_KNOWN_OFFER ? null : new FurnitureOffer(r, this, t, i, e.productCode);
  }
  addMatchingNodesForOffer(e, r) {
    let t = this.currentCatalogNavigator?.getNodesByOfferId(e, true) ?? null;
    if (t != null) for (let i of t) r.set(i.pageId, true);
  }
  static matchesSearchEntry(e, r) {
    for (let t of e.searchTerms) if (t.indexOf(r) >= 0) return true;
    return false;
  }
  static addSearchTerm(e, r) {
    let t = HabboCatalog.normalizeSearchText(r);
    if (t.length > 0 && !e.includes(t)) {
      e.push(t);
    }
  }
  static isExcludedFromFurnitureSearchResults(e) {
    return HabboCatalog.startsWith(e.className, "bc_");
  }
  static startsWith(e, r) {
    return e != null && e.indexOf(r) === 0;
  }
  static normalizeSearchText(e) {
    return e == null ? "" : e.toLocaleLowerCase();
  }
  static resolveSearchProductCode(e) {
    return HabboCatalog.SEARCH_PRODUCT_CODE_OVERRIDES[e.className] ?? e.className;
  }
  onCatalogIndex = __name((e) => {
    let r = this.getCatalogState(e.catalogType);
    if (r?.catalogNavigator == null || e.root == null) return;
    this._newAdditionsAvailable = e.newAdditionsAvailable;
    r.catalogNavigator.buildCatalogIndex(e.root);
    if (e.catalogType === this._catalogType) {
      r.catalogNavigator.showIndex();
    }
    let t = r._requestedPage;
    switch (t.requestType) {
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
          r.catalogNavigator.loadFrontPage();
        }
        break;
      case RequestedPage.REQUEST_TYPE_ID:
        r.catalogNavigator.openPageById(t.requestId, t.requestedOfferId);
        t.resetRequest();
        break;
      case RequestedPage.REQUEST_TYPE_NAME:
        r.catalogNavigator.openPage(t.requestName);
        t.resetRequest();
        break;
    }
  }, "onCatalogIndex");
  onCatalogPage = __name((e) => {
    let r = e.getParser();
    if (r == null) return;
    let t = this.getCatalogState(r.catalogType);
    if (t?.catalogViewer == null) return;
    let i = new PageLocalization(r.localization?.images.concat() ?? [], r.localization?.texts.concat() ?? []);
    let s = [];
    for (let o of r.offers) {
      let d = this.createOffer(o, r.catalogType);
      if (d != null) {
        s.push(d);
      }
    }
    if (r.frontPageItems.length > 0) {
      this.__frontPageItems = r.frontPageItems.slice();
    }
    if (t.lastPageRequestId === r.pageId) {
      t.catalogViewer.showCatalogPage(r.pageId, r.layoutCode, i, s, r.offerId, r.acceptSeasonCurrencyAsCredits);
    }
    if (this._recycler != null) {
      if (this.mainWindowVisible() && r.layoutCode === "recycler") {
        this._recycler.activate();
      }
      this.setupInventoryForRecycler(this._recycler.active && this.mainWindowVisible() && r.layoutCode === "recycler");
    }
    this.setCatalogBusy(r.catalogType, false);
  }, "onCatalogPage");
  onCatalogPublished = __name((e) => {
    if (e.newFurniDataHash !== "") {
      this._sessionDataManager.newFurniDataHash = e.newFurniDataHash;
    }
    this._furniDataRefreshNeeded = true;
    let r = this.mainWindowVisible();
    this.reset();
    if (r)
      this._windowManager?.alert(
        "${catalog.alert.published.title}",
        "${catalog.alert.published.description}",
        0,
        this.alertDialogEventProcessor,
      );
    else {
      let t =
        this._localization?.getLocalization("catalog.alert.published.description") ??
        "${catalog.alert.published.description}";
      this._notifications?.addItem(t, NotificationType.INFO, "if_icon_temp_png");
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
    for (let [r, t] of e.points) this.events.dispatchEvent?.(new PurseEvent(PurseEvent.ACTIVITY_POINT_BALANCE, t, r));
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }, "onActivityPoints");
  onActivityPointNotification = __name((e) => {
    let r = new Map(this._purse.activityPoints);
    r.set(e.type, e.amount);
    this._purse.activityPoints = r;
    this.updatePurse();
    if (this._soundManager != null && e.type === ActivityPointTypeEnum.DUCKET) {
      this._soundManager.playSound(HabboSoundTypesEnum.SOUND_DUCKET_BALANCE);
    }
    this.events.dispatchEvent?.(new PurseEvent(PurseEvent.ACTIVITY_POINT_BALANCE, e.amount, e.type));
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }, "onActivityPointNotification");
  onSubscriptionInfo = __name((e) => {
    let r = e.getParser();
    this._purse.clubDays = r.daysToPeriodEnd;
    this._purse.clubPeriods = r.periodsSubscribedAhead;
    this._purse.isVIP = r.isVIP;
    this._purse.pastClubDays = r.pastClubDays;
    this._purse.pastVipDays = r.pastVipDays;
    this._purse.minutesUntilExpiration = r.minutesUntilExpiration;
    this._purse.minutesSinceLastModified = r.minutesSinceLastModified;
    this.updatePurse();
    if (this._vipPurchaseReturnPage != null) {
      let t = this._vipPurchaseReturnPage;
      this._vipPurchaseReturnPage = null;
      this.openCatalogPage(t);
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
    let r = e.getParser();
    if (r.notEnoughCredits) {
      this.showNotEnoughCreditsAlert();
    } else {
      if (r.notEnoughActivityPoints) {
        this.showNotEnoughActivityPointsAlert(r.activityPointType);
      }
    }
    this._confirmationDialog?.notEnoughCredits();
  }, "onNotEnoughBalance");
  onPurchaseError = __name((e) => {
    let r = e.getParser().errorCode;
    let t = r > 0 ? `\${catalog.alert.purchaseerror.description.${r}}` : "${catalog.alert.purchaseerror.description}";
    this._windowManager?.alert("${catalog.alert.purchaseerror.title}", t, 0, this.alertDialogEventProcessor);
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
  }, "onPurchaseError");
  onPurchaseNotAllowed = __name((e) => {
    let r = "${catalog.alert.purchasenotallowed.unknown.description}";
    switch (e.getParser().errorCode) {
      case 1:
        r = "${catalog.alert.purchasenotallowed.hc.description}";
        break;
    }
    this._windowManager?.alert("${catalog.alert.purchasenotallowed.title}", r, 0, this.alertDialogEventProcessor);
  }, "onPurchaseNotAllowed");
  onPurchaseOK = __name((e) => {
    let t = e.getParser().offer?.localizationId ?? "";
    if (t !== "") {
      this.events.dispatchEvent?.(new CatalogFurniPurchaseEvent(t));
    }
    if (this._confirmationDialog != null) {
      if (!this._isPlacingFurni && !this._confirmationDialog.isGiftPurchase()) {
        let i = this._confirmationDialog.getIconWrapper();
        if (i?.bitmap != null) {
          let s = new FlashPoint();
          i.getGlobalPosition(s);
          let o = HabboToolbarIconEnum.INVENTORY;
          if (this._confirmationDialog.productType === ProductTypeEnum.PRODUCT_TYPE_EFFECT) {
            o = HabboToolbarIconEnum.MEMENU;
          }
          this._toolbar?.createTransitionToIcon(o, i.bitmap.clone(), s.x, s.y);
        }
      }
      this._confirmationDialog.ltdRaffleEnded();
      this._confirmationDialog.dispose();
    }
    this._confirmationDialog = null;
  }, "onPurchaseOK");
  onVoucherRedeemOk = __name((e) => {
    let r = "${catalog.alert.voucherredeem.ok.description}";
    if (e.productName !== "") {
      let t = "catalog.alert.voucherredeem.ok.description.furni";
      this._localization?.registerParameter(t, "productName", e.productName);
      this._localization?.registerParameter(t, "productDescription", e.productDescription);
      r = `\${${t}}`;
    }
    this._windowManager?.alert("${catalog.alert.voucherredeem.ok.title}", r, 0, this.alertDialogEventProcessor);
  }, "onVoucherRedeemOk");
  onVoucherRedeemError = __name((e) => {
    let r = `\${catalog.alert.voucherredeem.error.description.${e.errorCode}}`;
    this._windowManager?.alert("${catalog.alert.voucherredeem.error.title}", r, 0, this.alertDialogEventProcessor);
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
    let r = e.getParser();
    if (r == null) return;
    let t = new MarketplaceItemStats();
    t.averagePrice = r.averagePrice;
    t.offerCount = r.offerCount;
    t.historyLength = r.historyLength;
    t.dayOffsets = r.dayOffsets ?? [];
    t.averagePrices = r.averagePrices ?? [];
    t.soldAmounts = r.soldAmounts ?? [];
    t.lowestCurrentPrice = r.lowestCurrentPrice;
    t.suggestedPrice = r.suggestedPrice;
    this._marketPlace?.setNftItemStats(t);
  }, "onNftMarketplaceItemStats");
  onMarketplaceItemStats = __name((e) => {
    let r = e.getParser();
    let t = new MarketplaceItemStats();
    t.averagePrice = r.averagePrice;
    t.offerCount = r.offerCount;
    t.historyLength = r.historyLength;
    t.dayOffsets = r.dayOffsets;
    t.averagePrices = r.averagePrices;
    t.soldAmounts = r.soldAmounts;
    t.furniCategoryId = r.furniCategoryId;
    t.furniTypeId = r.furniTypeId;
    t.lowestCurrentPrice = r.lowestCurrentPrice;
    t.suggestedPrice = r.suggestedPrice;
    if (this._marketPlace) {
      this._marketPlace.itemStats = t;
    }
  }, "onMarketplaceItemStats");
  onMarketPlaceOffers = __name((e) => {
    this._clubBuyController?.onOffers(e.getParser());
  }, "onMarketPlaceOffers");
  onClubExtendOffer = __name((e) => {
    this._clubExtendController?.onOffer(e);
  }, "onClubExtendOffer");
  onClubGiftInfo = __name((e) => {
    let r = e.getParser();
    let t = [];
    for (let i of r.offers) {
      let s = this.createOffer(i);
      if (s != null) {
        t.push(s);
      }
    }
    this._clubGiftController?.setInfo(r.daysUntilNextGift, r.giftsAvailable, t, r.giftData);
  }, "onClubGiftInfo");
  onGuildMemberships = __name((e) => {
    this._groupMembershipsController?.onGuildMembershipsMessageEvent(e);
  }, "onGuildMemberships");
  onBuildersClubSubscriptionStatus = __name((e) => {
    let r = e.getParser();
    this._builderFurniLimit = r.furniLimit;
    this._builderMaxFurniLimit = r._maxFurniLimit;
    this._builderSecondsLeft = r.secondsLeft;
    this._builderMembershipUpdateTime = getTimer();
    this._builderSecondsLeftWithGrace = r._secondsLeftWithGrace;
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
    let t = e.getParser().offerData;
    let i = t?.products?.[0] ?? null;
    if (t == null || i == null) return;
    if (i.uniqueLimitedItem) {
      this._catalogViewer?.currentPage?.updateLimitedItemsLeft(t.offerId, i.uniqueLimitedItemsLeft);
    }
    let s = this.createOffer(t);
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
      let i = (this._confirmationDialog?.getNftImage() ?? null)?.productInfo ?? null;
      let s = i != null ? (this._collectiblesController?.getProductName(i) ?? "unknown") : "unknown";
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
    let r = `notification.raffle.${e.getParser().hasWon ? "won" : "lost"}`;
    let t = this._localization?.getLocalization(r, r) ?? r;
    this._notifications?.addItem(t, NotificationType.LTD);
  }, "onLtdRaffleResult");
  onApproveNameResult = __name((e) => {
    if (this._catalogViewer == null) return;
    let r = e.getParser();
    this._catalogViewer.dispatchWidgetEvent(new CatalogWidgetApproveNameResultEvent(r.result, r.nameValidationInfo));
  }, "onApproveNameResult");
  onSellablePalettes = __name((e) => {
    let r = e.getParser();
    this._sellablePetPalettes.remove(r.productCode);
    let t = r.sellablePalettes;
    if (t.length !== 0) {
      this._sellablePetPalettes.add(r.productCode, t.slice());
      this._catalogViewer?.dispatchWidgetEvent(new CatalogWidgetSellablePetPalettesEvent(r.productCode, t.slice()));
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
    let r = e.getParser();
    if (!(r == null || this._recycler == null)) {
      this._recycler.setSystemStatus(r.recyclerStatus, r.recyclerTimeoutSeconds);
    }
  }, "onRecyclerStatus");
  onRecyclerFinished = __name((e) => {
    let r = e.getParser();
    if (!(r == null || this._recycler == null)) {
      this._recycler.setFinished(r.recyclerFinishedStatus, r.prizeId);
    }
  }, "onRecyclerFinished");
  onRecyclerPrizes = __name((e) => {
    let r = e.getParser();
    if (!(r == null || this._recycler == null)) {
      this._recycler.storePrizeTable(r.prizeLevels);
    }
  }, "onRecyclerPrizes");
  onSnowWarGameTokenOffer = __name((e) => {
    let r = e.getParser();
    this._snowWarTokensOffer = null;
    this._snowWarTokensOffer2 = null;
    this._snowWarTokensOffer3 = null;
    for (let t of r.offers) {
      let i = new GameTokensOffer(
        t.offerId,
        t.localizationId,
        t.priceInCredits,
        t.priceInActivityPoints,
        t.activityPointType,
      );
      switch (t.localizationId) {
        case HabboCatalog.GET_SNOWWAR_TOKENS:
          this._snowWarTokensOffer = i;
          break;
        case HabboCatalog.GET_SNOWWAR_TOKENS2:
          this._snowWarTokensOffer2 = i;
          break;
        case HabboCatalog.GET_SNOWWAR_TOKENS3:
          this._snowWarTokensOffer3 = i;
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
    let t =
      (this._roomSessionManager?.getSession(e.roomId) ?? null)?.userDataManager.getUserDataByIndex(e.objectId)?.name ??
      null;
    this._offerPlacingCallbackReceiver?.onDragAndDropDone(true, t);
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
    let r = this._offerInFurniPlacing;
    let t = r.product;
    let i = this._offerPlacingCallbackReceiver;
    let s = e.placedInRoom;
    if (e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM)
      switch (r.product?.furnitureData?.className ?? "") {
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
      r,
    );
    i?.onDragAndDropDone(true, null);
    if (this._catalogType === CatalogType.NORMAL && t != null) {
      switch (e.category) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          this._roomEngine?.addObjectFurniture(
            e.roomId,
            e.objectId,
            t.productClassId,
            new Vector3d(e.x, e.y, e.z),
            new Vector3d(e.direction, 0, 0),
            0,
            new LegacyStuffData(),
          );
          break;
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          switch (t.furnitureData?.className) {
            case "floor":
            case "wallpaper":
            case "landscape":
              this.updateRoom(t.furnitureData.className, t.extraParam);
              break;
            default:
              this._roomEngine?.addObjectWallItem(
                e.roomId,
                e.objectId,
                t.productClassId,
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
      let o = r.page?.pageId ?? -1;
      switch (
        (o === CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH &&
          (o = (this.currentCatalogNavigator?.getNodesByOfferId(r.offerId, true) ?? null)?.[0]?.pageId ?? o),
        e.category)
      ) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          this.send(
            new BuildersClubPlaceRoomItemMessageComposer(
              o,
              r.offerId,
              r.product?.extraParam ?? "",
              e.x,
              e.y,
              e.direction,
            ),
          );
          break;
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          this.send(
            new BuildersClubPlaceWallItemMessageComposer(o, r.offerId, r.product?.extraParam ?? "", e.wallLocation),
          );
          break;
      }
      if (this._keepPlacingAfterPurchase) {
        this.requestSelectedItemToMover(i, r, true);
      } else {
        this.toggleBuilderCatalog();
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
      let r = this._roomEngine.getRoomObjectCount(e.roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
      for (let t = 0; t < r; t++) {
        let i = this._roomEngine.getRoomObjectWithIndex(e.roomId, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
        let s = i != null ? e.userDataManager.getUserDataByIndex(i.getId()) : null;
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
    let r = this.builderSecondsLeftWithGrace;
    if (this._isBuilderMember && e <= 0 && r > 0) {
      this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_BUILDER_MEMBERSHIP_IN_GRACE));
    } else {
      if (this._isBuilderInGrace && r <= 0) {
        this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_BUILDER_MEMBERSHIP_EXPIRED));
      }
    }
    this._isBuilderMember = e > 0;
    this._isBuilderInGrace = r > 0;
    let t = `builder.header.status.${this._isBuilderMember ? "member" : this._isBuilderInGrace ? "grace" : "trial"}`;
    let i = this._localization.getLocalization(t);
    this._localization.registerParameter("builder.header.title", "bcstatus", i);
    let s = this._isBuilderMember
      ? FriendlyTime.getFriendlyTime(this._localization, e)
      : this._isBuilderInGrace
        ? FriendlyTime.getFriendlyTime(this._localization, r)
        : i;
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
      let r = this.getProperty("link.format.duckets");
      if (r !== "") {
        this._windowManager?.alert(
          "${catalog.alert.external.link.title}",
          "${catalog.alert.external.link.desc}",
          0,
          this.onExternalLink,
        );
        HabboWebTools.navigateToURL(r, "habboMain");
      }
    }
  }, "noDucketsConfirmDialogEventProcessor");
  onExternalLink = __name((...e) => {
    e[0].dispose();
  }, "onExternalLink");
  resetObjectMover(e = true) {
    if (e && this._isPlacingFurni) {
      let r = this.getCatalogState(this._catalogType);
      this.showMainWindow(r);
      this.dispatchRoomChangedToCatalogPage(r);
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
