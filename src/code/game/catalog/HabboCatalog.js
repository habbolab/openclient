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
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
    this.initFields();
    this._utils = new HabboCatalogUtils(this);
    this._videoOffers = new VideoOfferManager(this);
    this._collectorHub = {
      getProductName: __name((a) => this.getProductData(a.itemTypeId)?.name ?? a.itemTypeId, "getProductName"),
      getProductType: __name((a) => a.itemTypeId, "getProductType"),
      itemAddedToInventory: __name((a, s, o) => {}, "itemAddedToInventory"),
      itemRemovedFromInventory: __name((a, s, o) => {}, "itemRemovedFromInventory"),
    };
    this._earnings = new EarningsController(e, 0, assetLibraryCollection);
    this._clubCenter = new HabboClubCenter(e, 0, assetLibraryCollection);
    this._collectiblesController = new CollectiblesController(e, 0, assetLibraryCollection);
    this._specialItemsController = new SpecialItemsController(e, 0, assetLibraryCollection);
    this._collectorHub = this._collectiblesController;
    e.attachComponent?.(this._clubCenter, [new IIDHabboClubCenter()]);
    e.attachComponent?.(this._earnings, [new IIDVaultController()]);
    e.attachComponent?.(this._collectiblesController, [new IIDCollectiblesController()]);
    this._habbiconController = new HabbiconController(e, 0, assetLibraryCollection);
    e.attachComponent?.(this._habbiconController, [new IIDHabbiconController()]);
    e.attachComponent?.(this._specialItemsController, [new IIDSpecialItemsController()]);
    e.attachComponent(new CursedDragonAdoptionController(e, 0, assetLibraryCollection), [
      new IIDCursedDragonAdoptionController(),
    ]);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(
        new IIDHabboNavigator(),
        (navigator) => {
          this._navigator = navigator;
        },
        false,
      ),
      // patch 014-catalog-find-groups-new-navigator
      new ComponentDependency(
        new IIDHabboNewNavigator(),
        (ocNewNavigator) => {
          this._ocNewNavigator = ocNewNavigator;
        },
        false,
      ),
      // end patch 014-catalog-find-groups-new-navigator
      new ComponentDependency(
        new IIDSessionDataManager(),
        (sessionDataManager) => {
          this._sessionDataManager = sessionDataManager;
        },
        true,
        [{ type: SessionDataEvent._rdafd2ce947d42d, callback: this._rf895dd3dc85e72.bind(this) }],
      ),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        false,
        [
          {
            type: RoomEngineObjectEvent.PLACED,
            callback: __name((event) => this.onObjectPlacedInRoom(event), "callback"),
          },
          {
            type: RoomEngineObjectEvent.PLACED_ON_USER,
            callback: __name((event) => this.onObjectPlaceOnUser(event), "callback"),
          },
        ],
      ),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (toolbar) => {
          this._toolbar = toolbar;
        },
        false,
        [
          {
            type: HabboToolbarEvent.TOOLBAR_CLICK,
            callback: __name((event) => this.onHabboToolbarEvent(event), "callback"),
          },
        ],
      ),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (avatarRenderManager) => {
          this._avatarRenderManager = avatarRenderManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboFreeFlowChat(),
        (freeFlowChat) => {
          this._freeFlowChat = freeFlowChat;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboFriendList(),
        (friendList) => {
          this._friendList = friendList;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboInventory(),
        (inventory) => {
          this._inventory = inventory;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboQuestEngine(),
        (questEngine) => {
          this._questEngine = questEngine;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (roomSessionManager) => {
          this._roomSessionManager = roomSessionManager;
        },
        false,
        [
          { type: RoomSessionEvent.STARTED, callback: __name((event) => this.onRoomSessionEvent(event), "callback") },
          { type: RoomSessionEvent.ENDED, callback: __name((event) => this.onRoomSessionEvent(event), "callback") },
        ],
      ),
      new ComponentDependency(
        new IIDHabboNotifications(),
        (notifications) => {
          this._notifications = notifications;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboSoundManager(),
        (soundManager) => {
          this._soundManager = soundManager;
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
  set giftReceiver(giftReceiver) {
    this._giftReceiver = giftReceiver;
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
  set roomAdPurchaseData(roomAdPurchaseData) {
    this._roomAdPurchaseData = roomAdPurchaseData;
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
  getOfferCenter(offerExtension) {
    if (this._offerCenter == null) {
      this._offerCenter = new OfferCenter(this.windowManager, this.assets, this);
    }
    this._offerCenter.offerExtension = offerExtension;
    return this._offerCenter;
  }
  getActivityPointName(e) {
    let property = this.getProperty(`activitypoint.name.${e}`);
    return this._localization?.getLocalization(property, property) ?? property;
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
    let lastPageRequestId = this.getCatalogState(CatalogType.NORMAL)?.lastPageRequestId ?? -1;
    let activeRoomId = this._roomEngine?.activeRoomId ?? 0;
    let roomAdPurchaseData = new RoomAdPurchaseData();
    roomAdPurchaseData.name = t;
    roomAdPurchaseData.extended = true;
    roomAdPurchaseData.extendedFlatId = activeRoomId;
    roomAdPurchaseData.description = r;
    roomAdPurchaseData.flatId = activeRoomId;
    roomAdPurchaseData.roomName = a;
    roomAdPurchaseData.expirationTime = s;
    roomAdPurchaseData.categoryId = o;
    this._roomAdPurchaseData = roomAdPurchaseData;
    this.openCatalogPage(e);
    if (this.currentCatalogNavigator?.getNodeByName(e)?.pageId === lastPageRequestId) {
      this.getRoomAdsPurchaseInfo();
    }
  }
  openCatalogPageById(e, t, r = null) {
    let a = r ?? CatalogType.NORMAL;
    let catalogState = this.getCatalogState(a);
    if (this._initialized && catalogState?.catalogNavigator?.initialized) {
      this.toggleCatalog(a, true, false);
      catalogState.catalogViewer?.setForceRefresh();
      catalogState.catalogNavigator.openPageById(e, t);
      return;
    }
    this.toggleCatalog(a);
    let o = this.ensureCatalogState(a);
    o._requestedPage.requestById = e;
    o._requestedPage.requestedOfferId = t;
  }
  openCatalogPageByOfferId(e, t = null) {
    let r = t ?? CatalogType.NORMAL;
    let catalogState = this.getCatalogState(r);
    if (this._initialized && catalogState?.catalogNavigator?.initialized) {
      this.toggleCatalog(r, true, false);
      catalogState.catalogViewer?.setForceRefresh();
      catalogState.catalogNavigator.openPageByOfferId(e);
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
  displayProductIcon(e, t, bitmapWrapperController) {
    this._utils.displayProductIcon(e, t, bitmapWrapperController);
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
    let roomAdPurchaseData = this._roomAdPurchaseData;
    if (roomAdPurchaseData != null && roomAdPurchaseData.offerId === t) {
      if (
        roomAdPurchaseData.extended &&
        roomAdPurchaseData.expirationTime != null &&
        roomAdPurchaseData.expirationTime.getTime() < Date.now()
      ) {
        roomAdPurchaseData.extended = false;
      }
      this.send(
        new PurchaseRoomAdMessageComposer(
          e,
          t,
          roomAdPurchaseData.flatId,
          roomAdPurchaseData.name ?? "",
          roomAdPurchaseData.extended,
          roomAdPurchaseData.description,
          roomAdPurchaseData.categoryId,
        ),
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
    let gameTokensOffer = this.getGameTokensOffer(e);
    if (gameTokensOffer != null) {
      this.showPurchaseConfirmation(gameTokensOffer, -1, gameTokensOffer.localizationId, 1, null);
      return;
    }
    this.send(new GetSnowWarGameTokensOfferComposer());
  }
  purchaseGameTokensOffer(e) {
    let gameTokensOffer = this.getGameTokensOffer(e);
    if (gameTokensOffer != null) {
      this.send(new PurchaseSnowWarGameTokensOfferComposer(gameTokensOffer.offerId));
    }
  }
  purchaseMintTokens(e, t) {
    this.send(new PurchaseMintTokenMessageComposer(e, t));
  }
  purchaseNftOffer(e, t) {
    this.send(new NftStorePurchaseMessageComposer(e, t));
  }
  purchaseOffer(e, t = "", r = 1) {
    let pageId = (this.getCatalogNavigator(CatalogType.NORMAL)?.getNodesByOfferId(e, true) ?? null)?.[0]?.pageId ?? -1;
    if (pageId >= 0) {
      this.purchaseProduct(pageId, e, t, r);
    }
  }
  purchaseWillBeGift(purchaseWillBeGift) {
    this._purchaseWillBeGift = purchaseWillBeGift;
  }
  approveName(e, t) {
    this.send(new ApproveNameMessageComposer(e, t));
  }
  getSellablePetPalettes(e) {
    let value = this._sellablePetPalettes.getValue(e) ?? null;
    return value != null ? value.slice() : (this.send(new GetSellablePetPalettesComposer(e)), null);
  }
  rememberPageDuringVipPurchase(e) {
    let nodeById = this.currentCatalogNavigator?.getNodeById(e) ?? null;
    this._vipPurchaseReturnPage = nodeById?.pageName ?? "frontpage";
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
      let friendNames = this._friendList?.getFriendNames() ?? [];
      let p = c;
      if (p == null) {
        p = this._giftReceiver;
      }
      this._confirmationDialog.showOffer(this, this._roomEngine, e, t, r, a, s, friendNames, p, f);
    } else if (e instanceof ClubBuyOfferData) {
      if (t === -1) {
        let nodeByName = this.currentCatalogNavigator?.getNodeByName(CatalogPageName.CATALOG_PAGE_CLUB) ?? null;
        if (nodeByName != null) {
          t = nodeByName.pageId;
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
    let activityPointName = this.getActivityPointName(e);
    let localizationWithParams = this.localization.getLocalizationWithParams(
      "catalog.alert.notenough.activitypoints.title",
      "",
      "currencyname",
      activityPointName,
    );
    let localizationWithParams2 = this.localization.getLocalizationWithParams(
      "catalog.alert.notenough.activitypoints.description",
      "",
      "currencyname",
      activityPointName,
    );
    if (e === ActivityPointTypeEnum.DUCKET) {
      this._windowManager?.confirm(
        localizationWithParams,
        localizationWithParams2,
        0,
        this.noDucketsConfirmDialogEventProcessor,
      );
    } else {
      this._windowManager?.alert(localizationWithParams, localizationWithParams2, 0, this.alertDialogEventProcessor);
    }
  }
  setImageFromAsset(windowModel, t, callback) {
    if (t === "") return;
    let assetByName = this.assets.getAssetByName(t);
    if (assetByName?.content instanceof BitmapData) {
      if (windowModel != null) {
        HabboCatalog.setElementImageCentered(windowModel, assetByName.content);
      }
      return;
    }
    let assetFromFile = this.assets.loadAssetFromFile(
      t,
      new URLRequest(`${this.imageGalleryHost}${t}.png`),
      "image/png",
    );
    if (callback != null) {
      assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, callback);
    }
  }
  setLeftPaneVisibility(e) {
    let childByName = this._mainContainer?.findChildByName("navigationContainer");
    if (childByName != null) {
      childByName.visible = e;
    }
    let childByName2 = this._mainContainer?.findChildByName("searchContainer");
    if (childByName2 != null) {
      childByName2.visible = e;
    }
  }
  isHabbiconOfferOwned(unknownIHabboCatalog1) {
    return !this.getBoolean("habbicons.enabled") ||
      unknownIHabboCatalog1 == null ||
      unknownIHabboCatalog1.product == null ||
      unknownIHabboCatalog1.product.productType !== ProductTypeEnum.PRODUCT_TYPE_HABBICON ||
      this._habbiconController == null
      ? false
      : this.isHabbiconOwned(Number(unknownIHabboCatalog1.product.extraParam) | 0);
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
  isDraggable(unknownIHabboCatalog1) {
    let currentRoomSession = this._currentRoomSession;
    return (
      this.getBoolean("catalog.drag_and_drop") &&
      currentRoomSession != null &&
      (this._catalogViewer?.currentPage == null || this._catalogViewer.currentPage.allowDragging) &&
      ((this._catalogType === CatalogType.NORMAL &&
        (currentRoomSession.isRoomOwner ||
          (currentRoomSession.isGuildRoom &&
            currentRoomSession.roomControllerLevel >= RoomControllerLevelEnum.GUILD_MEMBER))) ||
        (this._catalogType === CatalogType.BUILDER &&
          this.getBuilderFurniPlaceableStatusForOffer(unknownIHabboCatalog1) === BuilderFurniPlaceableStatus.OKAY)) &&
      unknownIHabboCatalog1.pricingModel !== Offer.PRICING_MODEL_BUNDLE &&
      unknownIHabboCatalog1.pricingModel !== Offer.PRICING_MODEL_MULTI &&
      unknownIHabboCatalog1.product != null &&
      unknownIHabboCatalog1.product.productType !== ProductTypeEnum.PRODUCT_TYPE_EFFECT &&
      unknownIHabboCatalog1.product.productType !== ProductTypeEnum.PRODUCT_TYPE_CLUB
    );
  }
  getBuilderFurniPlaceableStatusForOffer(unknownIHabboCatalog1) {
    if (unknownIHabboCatalog1 == null) return BuilderFurniPlaceableStatus.MISSING_OFFER;
    if (this.builderFurniCount < 0 || this.builderFurniCount >= this.builderFurniLimit)
      return BuilderFurniPlaceableStatus.FURNI_LIMIT_REACHED;
    let currentRoomSession = this._currentRoomSession;
    return currentRoomSession == null
      ? BuilderFurniPlaceableStatus.NOT_IN_ROOM
      : this.getBuilderFurniPlaceableStatus(currentRoomSession);
  }
  canPlaceWithBC() {
    let currentRoomSession = this._currentRoomSession;
    return currentRoomSession == null
      ? false
      : this.getBuilderFurniPlaceableStatus(currentRoomSession) === BuilderFurniPlaceableStatus.OKAY;
  }
  requestSelectedItemToMover(offerPlacingCallbackReceiver, offerInFurniPlacing, keepPlacingAfterPurchase = false) {
    if (!this.isDraggable(offerInFurniPlacing) || this._roomEngine == null || offerInFurniPlacing.product == null)
      return;
    let a = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    switch (offerInFurniPlacing.product.productType) {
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
        -offerInFurniPlacing.offerId,
        a,
        offerInFurniPlacing.product.productClassId,
        offerInFurniPlacing.product.extraParam || null,
        offerInFurniPlacing.page?.layoutCode === RecolorableFurnitureCatalogWidget.PAGE_LAYOUT
          ? RecolorableFurnitureCatalogWidget.createStuffData(offerInFurniPlacing.product.extraParam)
          : null,
        -1,
        -1,
        null,
        keepPlacingAfterPurchase,
      )
    ) {
      this._offerInFurniPlacing = offerInFurniPlacing;
      this._offerPlacingCallbackReceiver = offerPlacingCallbackReceiver;
      this.hideMainWindow();
      this._isPlacingFurni = true;
      this._keepPlacingAfterPurchase = keepPlacingAfterPurchase;
    }
  }
  openInventoryCategory() {
    return this._inventory?.requestSelectedFurniToRecycler() ?? 0;
  }
  returnInventoryFurniFromRecycler(e) {
    return this._inventory?.returnInventoryFurniFromRecycler(e) ?? false;
  }
  syncPlacedOfferWithPurchase(unknownIHabboCatalog1) {
    if (
      this._placedObjectPurchaseData != null &&
      this._placedObjectPurchaseData.offerId !== unknownIHabboCatalog1.offerId
    ) {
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
    let placedObjectPurchaseData = this._placedObjectPurchaseData;
    if (placedObjectPurchaseData == null) return;
    let roomEngine = this._roomEngine;
    if (roomEngine != null && !roomEngine.disposed)
      switch (placedObjectPurchaseData.category) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          roomEngine.disposeObjectFurniture(placedObjectPurchaseData.roomId, placedObjectPurchaseData.objectId);
          break;
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          switch (placedObjectPurchaseData.furniData?.className) {
            case "floor":
            case "wallpaper":
            case "landscape":
              this.updateRoom("reset", "");
              break;
            default:
              roomEngine.disposeObjectWallItem(placedObjectPurchaseData.roomId, placedObjectPurchaseData.objectId);
              break;
          }
          break;
        default:
          roomEngine.deleteRoomObject(placedObjectPurchaseData.objectId, placedObjectPurchaseData.category);
          break;
      }
    placedObjectPurchaseData.dispose();
    this._placedObjectPurchaseData = null;
  }
  updateRoom(e, t) {
    let roomEngine = this._roomEngine;
    if (roomEngine == null) return;
    let activeRoomId = roomEngine.activeRoomId;
    let roomStringValue = roomEngine.getRoomStringValue(activeRoomId, RoomObjectVariableEnum.ROOM_WALL_TYPE) || "101";
    let roomStringValue2 = roomEngine.getRoomStringValue(activeRoomId, RoomObjectVariableEnum.ROOM_FLOOR_TYPE) || "101";
    let roomStringValue3 =
      roomEngine.getRoomStringValue(activeRoomId, RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE) || "1.1";
    roomEngine.updateObjectRoom(
      activeRoomId,
      e === "floor" ? t : roomStringValue2,
      e === "wallpaper" ? t : roomStringValue,
      e === "landscape" ? t : roomStringValue3,
      true,
    );
  }
  furniDataReady() {
    this._furnitureData = this._sessionDataManager?.getFurniData(this) ?? null;
    this._searchEntriesDirty = true;
    this._furniSearchIndex = null;
  }
  _rf895dd3dc85e72() {
    this.furniDataReady();
    for (let t of this._catalogStates?.values() ?? []) {
      let currentPage = t.catalogViewer?.currentPage;
      if (currentPage?.mode === CatalogPage.MODE_SEARCH) {
        t._rdaeb5ced385e2f = true;
      } else {
        currentPage?._r1755c172046b2c();
      }
    }
    let catalogState = this.getCatalogState(this._catalogType);
    if (catalogState != null && this.isMainWindowVisible(catalogState)) {
      this._r9d57c93c84027c(catalogState);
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
      let pendingToggleType = this._pendingToggleType;
      let pendingToggleForceOpen = this._pendingToggleForceOpen;
      let pendingToggleShowFrontPage = this._pendingToggleShowFrontPage;
      this._pendingToggleType = null;
      this.toggleCatalog(pendingToggleType, pendingToggleForceOpen, pendingToggleShowFrontPage);
    }
  }
  update(e) {
    this._roomPreviewer?.updatePreviewRoomView();
    if (getTimer() - this._builderMembershipDisplayUpdateTime > 500) {
      let builderSecondsLeft = this.builderSecondsLeft;
      let builderSecondsLeftWithGrace = this.builderSecondsLeftWithGrace;
      if (
        (builderSecondsLeft > -3 && builderSecondsLeft < 200) ||
        (builderSecondsLeftWithGrace > -3 && builderSecondsLeftWithGrace < 200)
      ) {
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
      let property = super.getProperty(e);
      return property.length > 0 ? property : t;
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
  openRentConfirmationWindow(furnitureData, t, r = -1, a = -1, s = false) {
    this._rentConfirmationWindow ??= new RentConfirmationWindow(this);
    this._rentConfirmationWindow.show(furnitureData, t, r, a, s);
  }
  itemAddedToInventory(e, t, r) {
    if (
      this._placedObjectPurchaseData == null ||
      this._placedObjectPurchaseData.productClassId !== e ||
      this._placedObjectPurchaseData.roomId !== (this._roomEngine?.activeRoomId ?? 0)
    )
      return;
    let a = t;
    let category = this._placedObjectPurchaseData.category;
    let wallLocation = this._placedObjectPurchaseData.wallLocation;
    let d = Math.trunc(this._placedObjectPurchaseData.x);
    let c = Math.trunc(this._placedObjectPurchaseData.y);
    let f = Math.trunc(this._placedObjectPurchaseData.direction);
    switch (category) {
      case FurniCategory.FLOOR: {
        let roomStringValue =
          this._roomEngine?.getRoomStringValue(this._roomEngine.activeRoomId, RoomObjectVariableEnum.ROOM_FLOOR_TYPE) ??
          null;
        if (this._placedObjectPurchaseData.extraParameter !== roomStringValue) {
          this.send(new RequestRoomPropertySet(a));
        }
        break;
      }
      case FurniCategory.WALL_PAPER: {
        let roomStringValue =
          this._roomEngine?.getRoomStringValue(this._roomEngine.activeRoomId, RoomObjectVariableEnum.ROOM_WALL_TYPE) ??
          null;
        if (this._placedObjectPurchaseData.extraParameter !== roomStringValue) {
          this.send(new RequestRoomPropertySet(a));
        }
        break;
      }
      case FurniCategory.LANDSCAPE: {
        let roomStringValue =
          this._roomEngine?.getRoomStringValue(
            this._roomEngine.activeRoomId,
            RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE,
          ) ?? null;
        if (this._placedObjectPurchaseData.extraParameter !== roomStringValue) {
          this.send(new RequestRoomPropertySet(a));
        }
        break;
      }
      default:
        this.send(new PlaceObjectMessageComposer(a, category, wallLocation, d, c, f));
        break;
    }
    this.resetPlacedOfferData();
  }
  toggleCatalog(pendingToggleType, pendingToggleForceOpen = false, pendingToggleShowFrontPage = true, a = "manual") {
    if (
      !(this._sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false) &&
      !this.getBoolean("builders.club.enabled")
    ) {
      pendingToggleType = CatalogType.NORMAL;
    }
    this._keyUpSearchTimer?.stop();
    this.cancelFurniInMover();
    let initialized = this._initialized;
    if (this._catalogStates == null && !this.initCatalog(pendingToggleType)) {
      this._pendingToggleType = pendingToggleType;
      this._pendingToggleForceOpen = pendingToggleForceOpen;
      this._pendingToggleShowFrontPage = pendingToggleShowFrontPage;
      return;
    }
    this._pendingToggleType = null;
    let catalogState = this.getCatalogState(this._catalogType);
    let d = this.setActiveCatalogState(pendingToggleType);
    let c = this.mainWindowVisible();
    let f = catalogState != null && catalogState !== d;
    if (d.catalogNavigator == null || !d.catalogNavigator.initialized) {
      this.refreshCatalogIndex(pendingToggleType);
    }
    if (f && catalogState != null && this.isMainWindowVisible(catalogState)) {
      this.hideMainWindow(catalogState, false);
    }
    if (!f && c && !pendingToggleForceOpen) {
      this.hideMainWindow(d, true);
    } else {
      if (!c || pendingToggleForceOpen || f) {
        if (pendingToggleType === CatalogType.BUILDER && a === "manual" && initialized && !c) {
          this.send(new BuildersClubQueryFurniCountMessageComposer());
        }
        if (this._newAdditionsAvailable) {
          this._newAdditionsAvailable = false;
          this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_NEW_ITEMS_HIDE));
          this.markNewAdditionPageOpened();
        }
        this.showMainWindow(d);
        if (pendingToggleShowFrontPage && d.catalogViewer?.currentPage == null && d.catalogNavigator?.initialized) {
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
    this.refreshCatalogWindowChrome(pendingToggleType, d.mainContainer);
    this.refreshBuilderStatus();
    if (this.mainWindowVisible() && this._recycler != null && this.getCurrentLayoutCode() === "recycler") {
      this._recycler.activate();
    } else {
      if (
        !this.mainWindowVisible() &&
        this._recycler != null &&
        catalogState?.catalogViewer?.getCurrentLayoutCode() === "recycler"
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
    let catalogWindowState = new CatalogWindowState(e);
    catalogWindowState.mainContainer = this.createMainWindow(e);
    if (catalogWindowState.mainContainer != null) {
      if (e === CatalogType.BUILDER) {
        catalogWindowState.mainContainer.height += 15;
      }
      catalogWindowState.catalogNavigator = new CatalogNavigator(this, catalogWindowState.mainContainer, e);
      catalogWindowState.catalogViewer = new CatalogViewer(
        this,
        catalogWindowState.mainContainer.findChildByName("layoutContainer"),
        e,
      );
      this.setElementImageForContainer(catalogWindowState.mainContainer, "creditsIcon", "purse_coins_small");
      this.setElementImageForContainer(catalogWindowState.mainContainer, "pixelsIcon", "purse_pixels_small");
      this.setElementImageForContainer(catalogWindowState.mainContainer, "clubIcon", "purse_club_small");
    }
    this._catalogStates ??= new Map();
    this._catalogStates.set(e, catalogWindowState);
    if (catalogWindowState.catalogNavigator != null) {
      this._catalogNavigators.set(e, catalogWindowState.catalogNavigator);
    }
    return catalogWindowState;
  }
  createMainWindow(e) {
    let catalogWindowAssetName = this.getCatalogWindowAssetName(e);
    let assetByName = this.assets.getAssetByName(catalogWindowAssetName);
    if (assetByName?.content == null || this._windowManager == null) return null;
    let a = this._windowManager.buildFromXML(assetByName.content, HabboCatalog.DESKTOP_WINDOW_LAYER);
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
    let childByName = a.findChildByName("search.input");
    if (childByName != null) {
      let c = this.onSearchInputEvent.bind(this);
      childByName.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, c);
      childByName.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, c);
      childByName.setSelection(0, childByName.text.length);
      a.findChildByName("clear_search_button")?.addEventListener(WindowMouseEvent.CLICK, this.onClearSearch.bind(this));
    }
    this.refreshCatalogWindowChrome(e, a);
    return a;
  }
  createRecycler() {
    this._recycler = new RecyclerLogic(this, this._windowManager);
  }
  showMainWindow(catalogWindowState = null) {
    catalogWindowState ??= this.getCatalogState(this._catalogType);
    !(
      this._windowManager == null ||
      catalogWindowState?.mainContainer == null ||
      catalogWindowState.mainContainer.parent != null
    ) &&
      (this.applyCatalogWindowPosition(catalogWindowState.mainContainer),
      (catalogWindowState.mainContainer.visible = true),
      this._windowManager.getDesktop(HabboCatalog.DESKTOP_WINDOW_LAYER)?.addChild(catalogWindowState.mainContainer),
      this._r9d57c93c84027c(catalogWindowState));
  }
  hideMainWindow(catalogWindowState = null, t = true) {
    catalogWindowState ??= this.getCatalogState(this._catalogType);
    !(
      this._windowManager == null ||
      catalogWindowState?.mainContainer == null ||
      catalogWindowState.mainContainer.parent == null
    ) &&
      (this._doNotCloseAfterVipPurchase ||
        (this.storeCatalogWindowPosition(catalogWindowState.mainContainer),
        (catalogWindowState.mainContainer.visible = false),
        this._windowManager
          .getDesktop(HabboCatalog.DESKTOP_WINDOW_LAYER)
          ?.removeChild(catalogWindowState.mainContainer),
        t && catalogWindowState.catalogViewer?.closeCurrentPage()),
      this._recycler != null &&
        this.getCurrentLayoutCode() === "recycler" &&
        (this._recycler.cancel(), this.setupInventoryForRecycler(false)),
      (this._doNotCloseAfterVipPurchase = false));
  }
  mainWindowVisible(e = null) {
    return this.isMainWindowVisible(this.getCatalogState(e ?? this._catalogType));
  }
  isMainWindowVisible(catalogWindowState) {
    return this._windowManager != null && catalogWindowState?.mainContainer?.parent != null;
  }
  getCatalogState(e) {
    return this._catalogStates?.get(e) ?? null;
  }
  ensureCatalogState(e) {
    this._catalogStates ??= new Map();
    return this.getCatalogState(e) ?? this.createCatalogWindowState(e);
  }
  setActiveCatalogState(catalogType) {
    this._catalogType = catalogType;
    let t = this.ensureCatalogState(catalogType);
    this._mainContainer = t.mainContainer;
    this._catalogViewer = t.catalogViewer;
    return t;
  }
  storeCatalogWindowPosition(windowModel) {
    if (!(
      windowModel == null ||
      this._syncingWindowPositions ||
      (this._storedWindowPosition.x === windowModel.x && this._storedWindowPosition.y === windowModel.y)
    )) {
      this._storedWindowPosition = new FlashPoint(windowModel.x, windowModel.y);
      this.syncCatalogWindowPositions();
    }
  }
  applyCatalogWindowPosition(windowModel) {
    if (windowModel != null) {
      this.setCatalogWindowPosition(windowModel, this._storedWindowPosition);
    }
  }
  syncCatalogWindowPositions() {
    if (this._catalogStates != null)
      for (let e of this._catalogStates.values())
        this.setCatalogWindowPosition(e.mainContainer, this._storedWindowPosition);
  }
  onMainWindowRelocate(windowEvent) {
    if (!this._syncingWindowPositions) {
      this.storeCatalogWindowPosition(windowEvent.target);
    }
  }
  setCatalogWindowPosition(windowModel, t) {
    if (!(windowModel == null || t == null || (windowModel.x === t.x && windowModel.y === t.y))) {
      this._syncingWindowPositions = true;
      windowModel.position = t.clone();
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
  send(messageComposer) {
    this.connection?.send(messageComposer);
  }
  addMessageEvent(messageEvent) {
    if (this._communication != null) {
      this._messageEvents.push(this._communication.addHabboConnectionMessageEvent(messageEvent));
    }
  }
  registerMessageEvents() {
    this.addMessageEvent(new CatalogIndexMessageEvent((event) => this.onCatalogIndex(event)));
    this.addMessageEvent(new CatalogPageMessageEvent((event) => this.onCatalogPage(event)));
    this.addMessageEvent(new CatalogPublishedMessageEvent((event) => this.onCatalogPublished(event)));
    this.addMessageEvent(new CreditBalanceEvent((event) => this.onCreditBalance(event)));
    this.addMessageEvent(new ActivityPointsMessageEvent((event) => this.onActivityPoints(event)));
    this.addMessageEvent(
      new HabboActivityPointNotificationMessageEvent((event) => this.onActivityPointNotification(event)),
    );
    this.addMessageEvent(new ScrSendUserInfoEvent((event) => this.onSubscriptionInfo(event)));
    this.addMessageEvent(new EmeraldBalanceMessageEvent((event) => this.onEmeraldBalance(event)));
    this.addMessageEvent(new SilverBalanceMessageEvent((event) => this.onSilverBalance(event)));
    this.addMessageEvent(new PurchaseErrorMessageEvent((event) => this.onPurchaseError(event)));
    this.addMessageEvent(new PurchaseNotAllowedMessageEvent((event) => this.onPurchaseNotAllowed(event)));
    this.addMessageEvent(new PurchaseOKMessageEvent((event) => this.onPurchaseOK(event)));
    this.addMessageEvent(new MarketPlaceOffersEvent((event) => this.onPublicMarketPlaceOffers(event)));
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
    this.addMessageEvent(new MarketPlaceOwnOffersEvent((event) => this.onMarketPlaceOwnOffers(event)));
    this.addMessageEvent(new NftMarketplaceBuyOfferResultEvent((e) => this._marketPlace?.onNftBuyOfferResult(e)));
    this.addMessageEvent(new MarketplaceBuyOfferResultEvent((event) => this.onMarketPlaceBuyResult(event)));
    this.addMessageEvent(new MarketplaceCancelOfferResultEvent((event) => this.onMarketPlaceCancelResult(event)));
    this.addMessageEvent(
      new MarketplaceCancelAllOffersResultEvent((event) => this.onMarketPlaceCancelAllResult(event)),
    );
    this.addMessageEvent(
      new MarketplaceClearOwnHistoryResultEvent((event) => this.onMarketPlaceClearOwnHistoryResult(event)),
    );
    this.addMessageEvent(new GiftWrappingConfigurationEvent((event) => this.onGiftWrappingConfiguration(event)));
    this.addMessageEvent(new GiftReceiverNotFoundEvent((event) => this.onGiftReceiverNotFound(event)));
    this.addMessageEvent(new NotEnoughBalanceMessageEvent((event) => this.onNotEnoughBalance(event)));
    this.addMessageEvent(new VoucherRedeemOkMessageEvent((event) => this.onVoucherRedeemOk(event)));
    this.addMessageEvent(new VoucherRedeemErrorMessageEvent((event) => this.onVoucherRedeemError(event)));
    this.addMessageEvent(new NftMarketplaceItemStatsEvent((event) => this.onNftMarketplaceItemStats(event)));
    this.addMessageEvent(new MarketplaceItemStatsEvent((event) => this.onMarketplaceItemStats(event)));
    this.addMessageEvent(new MarketplaceConfigurationEvent((event) => this.onMarketplaceConfiguration(event)));
    this.addMessageEvent(new HabboClubOffersMessageEvent((event) => this.onMarketPlaceOffers(event)));
    this.addMessageEvent(new HabboClubExtendOfferMessageEvent((event) => this.onClubExtendOffer(event)));
    this.addMessageEvent(new ClubGiftInfoEvent((event) => this.onClubGiftInfo(event)));
    this.addMessageEvent(new ApproveNameMessageEvent((event) => this.onApproveNameResult(event)));
    this.addMessageEvent(
      new BuildersClubSubscriptionStatusMessageEvent((event) => this.onBuildersClubSubscriptionStatus(event)),
    );
    this.addMessageEvent(new BuildersClubFurniCountMessageEvent((event) => this.onBuildersClubFurniCount(event)));
    this.addMessageEvent(new ProductOfferEvent((event) => this.onProductOffer(event)));
    this.addMessageEvent(new GuildMembershipsMessageEvent((event) => this.onGuildMemberships(event)));
    this.addMessageEvent(
      new BundleDiscountRulesetMessageEvent((event) => this.onBundleDiscountRulesetMessageEvent(event)),
    );
    this.addMessageEvent(new LimitedEditionSoldOutEvent((event) => this.onLimitedEditionSoldOut(event)));
    this.addMessageEvent(new RecyclerStatusMessageEvent((event) => this.onRecyclerStatus(event)));
    this.addMessageEvent(new RecyclerFinishedMessageEvent((event) => this.onRecyclerFinished(event)));
    this.addMessageEvent(new RecyclerPrizesMessageEvent((event) => this.onRecyclerPrizes(event)));
    this.addMessageEvent(new SellablePetPalettesMessageEvent((event) => this.onSellablePalettes(event)));
    this.addMessageEvent(new NftStorePurchaseMessageEvent((event) => this.onNftStorePurchase(event)));
    this.addMessageEvent(new LtdRaffleEnteredMessageEvent((event) => this.onLtdRaffleEntered(event)));
    this.addMessageEvent(new LtdRaffleResultMessageEvent((event) => this.onLtdRaffleResult(event)));
    this.addMessageEvent(new SnowWarGameTokensMessageEvent((event) => this.onSnowWarGameTokenOffer(event)));
  }
  createOffer(e, t = this._catalogType) {
    let r = [];
    let productData = this.getProductData(e.localizationId);
    for (let o of e.products) {
      let furnitureData = this.getFurnitureData(o.furniClassId, o.productType);
      r.push(
        new Product(
          o.productType,
          o.furniClassId,
          o.extraParam,
          this.getProductCountOverride(e.localizationId, furnitureData, o.productCount),
          productData,
          furnitureData,
          this,
          o.uniqueLimitedItem,
          o.uniqueLimitedItemSeriesSize,
          o.uniqueLimitedItemsLeft,
        ),
      );
    }
    if (r.length === 0 && !HabboCatalogUtils.buildersClub(e.localizationId)) return null;
    let offer = new Offer(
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
    return offer.productContainer != null && this.isOfferCompatibleWithCatalogType(offer, t)
      ? offer
      : (offer.dispose(), null);
  }
  isOfferCompatibleWithCatalogType(offer, t) {
    return (
      t === CatalogType.NORMAL ||
      (offer.pricingModel !== Offer.PRICING_MODEL_BUNDLE && offer.pricingModel !== Offer.PRICING_MODEL_MULTI)
    );
  }
  getProductCountOverride(e, furnitureData, r) {
    return (e === "wf_storage_furni_bd" && furnitureData?.className === "wf_storage_furni1") ||
      (e === "wf_storage_coins_bd" && furnitureData?.className === "wf_storage_coins2")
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
      let mainContainer = t.mainContainer;
      if (mainContainer == null) continue;
      let childByName = mainContainer.findChildByName("clubText");
      if (childByName != null) {
        childByName.caption = this._localization.getLocalization(e);
      }
      let childByName2 = mainContainer.findChildByName("clubIcon");
      if (childByName2 != null) {
        childByName2.style = this._purse.isVIP ? 20 : 19;
      }
    }
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }
  setElementImage(e, bitmapData) {
    this.setElementImageForContainer(this._mainContainer, e, bitmapData);
  }
  setElementImageForContainer(e, t, bitmapData) {
    let childByName = e?.findChildByName(t);
    let assetByName = this.assets.getAssetByName(bitmapData);
    if (childByName != null && assetByName?.content instanceof BitmapData) {
      HabboCatalog.setElementImageCentered(childByName, assetByName.content);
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
    let childByName = e.findChildByName("search.input");
    if (childByName != null) {
      childByName.focus();
      childByName.setSelection(0, childByName.text.length);
    }
  }
  setCatalogBusy(e, t) {
    let mainContainer = this.getCatalogState(e)?.mainContainer ?? null;
    if (mainContainer == null) return;
    mainContainer.caption = t
      ? "${generic.loading}"
      : e === CatalogType.NORMAL
        ? "${catalog.title}"
        : "${builder.catalog.title}";
    let childByName = mainContainer.findChildByName("search_waiting_for_results_mask");
    if (childByName != null) {
      childByName.visible = t;
    }
  }
  refreshCatalogWindowChrome(e, t) {
    if (t == null) return;
    let r = e === CatalogType.NORMAL;
    t.color = r ? 4296112 : 16758076;
    t.caption = r ? "${catalog.title}" : "${builder.catalog.title}";
    let childByName = t.findChildByName("catalog.header.background.border");
    if (childByName != null) {
      childByName.color = r ? 4281819765 : 4283320388;
    }
    let childByName2 = t.findChildByName("catalog.header.background.body");
    if (childByName2 != null) {
      childByName2.color = r ? 4279123794 : 4281149220;
    }
    let childByName3 = t.findChildByName("catalog.mode.header");
    if (childByName3 != null) {
      childByName3.visible = r;
    }
    let d = t.findChildByName("builder.mode.header");
    if (d != null) {
      d.visible = !r;
    }
  }
  onClearSearch(windowMouseEvent = null) {
    let childByName = this._mainContainer?.findChildByName("search.input");
    if (childByName == null || this._mainContainer == null) return;
    this._keyUpSearchTimer?.stop();
    childByName.text = "";
    childByName.setSelection(0, childByName.text.length);
    childByName.focus();
    let childByName2 = this._mainContainer.findChildByName("search.clear.icon");
    if (childByName2 != null) {
      childByName2.assetUri = "common_small_pen";
    }
    let previousPageId = this._catalogViewer?.previousPageId ?? 0;
    if (previousPageId > 0 || getPrivateMarketplacePage(previousPageId) != null) {
      this.currentCatalogNavigator?.openPageById(previousPageId, -1);
    }
    let childByName3 = this._mainContainer.findChildByName("search.helper");
    if (childByName3 != null) {
      childByName3.visible = true;
    }
  }
  onSearchInputEvent(windowKeyboardEvent) {
    let target = windowKeyboardEvent.target;
    if (target == null || this._mainContainer == null) return;
    if (windowKeyboardEvent instanceof WindowKeyboardEvent) {
      if (windowKeyboardEvent.keyCode === Keyboard.ENTER && target.text.length > 0) {
        this.performSearch(target.text);
      }
      return;
    }
    this._keyUpSearchTimer ??= new Timer(50, 1);
    this._keyUpSearchTimer.reset();
    this._keyUpSearchTimer.removeEventListener(TimerEvent.TIMER, this.onKeyUpSearchTimer);
    if (target.text.length >= 3) {
      this._keyUpSearchTimer.addEventListener(TimerEvent.TIMER, this.onKeyUpSearchTimer);
      this._keyUpSearchTimer.start();
    }
    let childByName = this._mainContainer.findChildByName("search.helper");
    if (childByName != null) {
      childByName.visible = target.text.length === 0;
    }
    let childByName2 = this._mainContainer.findChildByName("search.clear.icon");
    if (childByName2 != null) {
      childByName2.assetUri = target.text.length > 0 ? "icons_close" : "common_small_pen";
    }
    if (target.text.length === 0) {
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
    let catalogState = this.getCatalogState(this._catalogType);
    if (
      catalogState?.catalogNavigator == null ||
      catalogState.catalogViewer == null ||
      catalogState.mainContainer == null
    )
      return;
    catalogState._rdaeb5ced385e2f = false;
    this.ensureSearchEntries();
    let a = [];
    let s = [];
    let map = new Map();
    let d = HabboCatalog.normalizeSearchText(e);
    let c = StringUtil.toAlphaNumericLow(e, "tr");
    for (let l of this._searchEntries) {
      let furniData = l.furniData;
      if (
        (this._catalogType === CatalogType.BUILDER && !furniData.availableForBuildersClub) ||
        (this._catalogType === CatalogType.NORMAL && furniData.excludedFromDynamic) ||
        !HabboCatalog.matchesSearchEntry(l, d, c)
      )
        continue;
      let searchResultOffer = this.createSearchResultOffer(l);
      if (searchResultOffer != null) {
        this.addMatchingNodesForOffer(searchResultOffer.offerId, map);
        if (
          !HabboCatalog.isExcludedFromFurnitureSearchResults(furniData) &&
          (s.push(searchResultOffer), s.length >= HabboCatalog.MAX_SEARCH_RESULTS_LENGTH)
        )
          break;
      } else if (this._catalogType === CatalogType.BUILDER && furniData.furniLine !== "") {
        let b = HabboCatalog.normalizeSearchText(furniData.furniLine);
        if (b.length > 0 && !a.includes(b)) {
          a.push(b);
        }
      }
    }
    this._localization?.registerParameter("catalog.search.results", "count", s.length.toString());
    this._localization?.registerParameter("catalog.search.results", "needle", e);
    let childByName = catalogState.mainContainer.findChildByName(PageLocalization.HEADER_TITLE);
    if (childByName != null) {
      childByName.caption = "${catalog.search.header}";
    }
    catalogState.catalogNavigator.deactivateCurrentNode();
    catalogState.catalogViewer.showSearchResults(s, t);
    catalogState.catalogNavigator.filter(d, a, map);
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
          let localizedName = e.localizedName;
          let o = e._rbfe288ce7df3d7 === "tr";
          if (!o) {
            HabboCatalog.addSearchTerm(a, localizedName);
          }
          if (o || e._r7a595823f57f08 !== localizedName) {
            HabboCatalog.addSearchTerm(a, e._r7a595823f57f08);
          }
          HabboCatalog.addSearchTerm(a, r);
          let d = o ? StringUtil.toAlphaNumericLow(localizedName, "tr") : "";
          this._searchEntries.push(new CatalogSearchEntry(e, a, t, d));
        }
      this._searchEntriesDirty = false;
    }
  }
  createSearchResultOffer(catalogSearchEntry) {
    let furniData = catalogSearchEntry.furniData;
    let r = HabboCatalog.NO_KNOWN_OFFER;
    let a = false;
    if (this._catalogType === CatalogType.BUILDER) {
      if (
        furniData.bcOfferId !== HabboCatalog.NO_KNOWN_OFFER &&
        this.currentCatalogNavigator?.getNodesByOfferId(furniData.bcOfferId, true) != null
      ) {
        r = furniData.bcOfferId;
      }
    } else {
      if (
        furniData.purchaseOfferId !== HabboCatalog.NO_KNOWN_OFFER &&
        this.currentCatalogNavigator?.getNodesByOfferId(furniData.purchaseOfferId, true) != null
      ) {
        r = furniData.purchaseOfferId;
      } else {
        if (
          furniData.rentOfferId !== HabboCatalog.NO_KNOWN_OFFER &&
          this.currentCatalogNavigator?.getNodesByOfferId(furniData.rentOfferId, true) != null
        ) {
          r = furniData.rentOfferId;
          a = true;
        }
      }
    }
    return r === HabboCatalog.NO_KNOWN_OFFER
      ? null
      : new FurnitureOffer(furniData, this, r, a, catalogSearchEntry.productCode);
  }
  addMatchingNodesForOffer(e, t) {
    let nodesByOfferId = this.currentCatalogNavigator?.getNodesByOfferId(e, true) ?? null;
    if (nodesByOfferId != null) for (let a of nodesByOfferId) t.set(a.pageId, true);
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
  static isExcludedFromFurnitureSearchResults(furnitureData) {
    return HabboCatalog.startsWith(furnitureData.className, "bc_");
  }
  static startsWith(e, t) {
    return e != null && e.indexOf(t) === 0;
  }
  static normalizeSearchText(e) {
    return e == null ? "" : e.toLocaleLowerCase();
  }
  static resolveSearchProductCode(furnitureData) {
    return HabboCatalog.SEARCH_PRODUCT_CODE_OVERRIDES[furnitureData.className] ?? furnitureData.className;
  }
  onCatalogIndex = __name((e) => {
    let catalogState = this.getCatalogState(e.catalogType);
    if (catalogState?.catalogNavigator == null || e.root == null) return;
    this._newAdditionsAvailable = e.newAdditionsAvailable;
    catalogState.catalogNavigator.buildCatalogIndex(e.root);
    if (e.catalogType === this._catalogType) {
      catalogState.catalogNavigator.showIndex();
    }
    let requestedPage = catalogState._requestedPage;
    switch (requestedPage.requestType) {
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
          catalogState.catalogNavigator.loadFrontPage();
        }
        break;
      case RequestedPage.REQUEST_TYPE_ID:
        catalogState.catalogNavigator.openPageById(requestedPage.requestId, requestedPage.requestedOfferId);
        requestedPage.resetRequest();
        break;
      case RequestedPage.REQUEST_TYPE_NAME:
        catalogState.catalogNavigator.openPage(requestedPage.requestName);
        requestedPage.resetRequest();
        break;
    }
  }, "onCatalogIndex");
  onCatalogPage = __name((e) => {
    let parser = e.getParser();
    if (parser == null) return;
    let catalogState = this.getCatalogState(parser.catalogType);
    if (catalogState?.catalogViewer == null) return;
    let pageLocalization = new PageLocalization(
      parser.localization?.images.concat() ?? [],
      parser.localization?.texts.concat() ?? [],
    );
    let s = [];
    for (let o of parser.offers) {
      let offer = this.createOffer(o, parser.catalogType);
      if (offer != null) {
        s.push(offer);
      }
    }
    if (parser.frontPageItems.length > 0) {
      this.__frontPageItems = parser.frontPageItems.slice();
    }
    if (catalogState.lastPageRequestId === parser.pageId) {
      catalogState.catalogViewer.showCatalogPage(
        parser.pageId,
        parser.layoutCode,
        pageLocalization,
        s,
        parser.offerId,
        parser.acceptSeasonCurrencyAsCredits,
      );
    }
    if (this._recycler != null) {
      if (this.mainWindowVisible() && parser.layoutCode === "recycler") {
        this._recycler.activate();
      }
      this.setupInventoryForRecycler(
        this._recycler.active && this.mainWindowVisible() && parser.layoutCode === "recycler",
      );
    }
    this.setCatalogBusy(parser.catalogType, false);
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
      let localization =
        this._localization?.getLocalization("catalog.alert.published.description") ??
        "${catalog.alert.published.description}";
      this._notifications?.addItem(localization, NotificationType.INFO, "if_icon_temp_png");
    }
  }, "onCatalogPublished");
  refreshFurniData() {
    this._sessionDataManager?.refreshFurniData();
    this._furniDataRefreshNeeded = false;
  }
  onCreditBalance = __name((e) => {
    let balance = e.getParser().balance;
    let r = balance !== this._purse.credits;
    this._purse.credits = balance;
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
    let map = new Map(this._purse.activityPoints);
    map.set(e.type, e.amount);
    this._purse.activityPoints = map;
    this.updatePurse();
    if (this._soundManager != null && e.type === ActivityPointTypeEnum.DUCKET) {
      this._soundManager.playSound(HabboSoundTypesEnum.SOUND_DUCKET_BALANCE);
    }
    this.events.dispatchEvent?.(new PurseEvent(PurseEvent.ACTIVITY_POINT_BALANCE, e.amount, e.type));
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }, "onActivityPointNotification");
  onSubscriptionInfo = __name((e) => {
    let parser = e.getParser();
    this._purse.clubDays = parser.daysToPeriodEnd;
    this._purse.clubPeriods = parser.periodsSubscribedAhead;
    this._purse.isVIP = parser.isVIP;
    this._purse.pastClubDays = parser.pastClubDays;
    this._purse.pastVipDays = parser.pastVipDays;
    this._purse.minutesUntilExpiration = parser.minutesUntilExpiration;
    this._purse.minutesSinceLastModified = parser.minutesSinceLastModified;
    this.updatePurse();
    if (this._vipPurchaseReturnPage != null) {
      let vipPurchaseReturnPage = this._vipPurchaseReturnPage;
      this._vipPurchaseReturnPage = null;
      this.openCatalogPage(vipPurchaseReturnPage);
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
    let parser = e.getParser();
    if (parser.notEnoughCredits) {
      this.showNotEnoughCreditsAlert();
    } else {
      if (parser.notEnoughActivityPoints) {
        this.showNotEnoughActivityPointsAlert(parser.activityPointType);
      }
    }
    this._confirmationDialog?.notEnoughCredits();
  }, "onNotEnoughBalance");
  onPurchaseError = __name((e) => {
    let errorCode = e.getParser().errorCode;
    let r =
      errorCode > 0
        ? `\${catalog.alert.purchaseerror.description.${errorCode}}`
        : "${catalog.alert.purchaseerror.description}";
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
    let localizationId = e.getParser().offer?.localizationId ?? "";
    if (localizationId !== "") {
      this.events.dispatchEvent?.(new CatalogFurniPurchaseEvent(localizationId));
    }
    if (this._confirmationDialog != null) {
      if (!this._isPlacingFurni && !this._confirmationDialog.isGiftPurchase()) {
        let iconWrapper = this._confirmationDialog.getIconWrapper();
        if (iconWrapper?.bitmap != null) {
          let flashPoint = new FlashPoint();
          iconWrapper.getGlobalPosition(flashPoint);
          let o = HabboToolbarIconEnum.INVENTORY;
          if (this._confirmationDialog.productType === ProductTypeEnum.PRODUCT_TYPE_EFFECT) {
            o = HabboToolbarIconEnum.MEMENU;
          }
          this._toolbar?.createTransitionToIcon(o, iconWrapper.bitmap.clone(), flashPoint.x, flashPoint.y);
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
    let parser = e.getParser();
    if (parser == null) return;
    let marketplaceItemStats = new MarketplaceItemStats();
    marketplaceItemStats.averagePrice = parser.averagePrice;
    marketplaceItemStats.offerCount = parser.offerCount;
    marketplaceItemStats.historyLength = parser.historyLength;
    marketplaceItemStats.dayOffsets = parser.dayOffsets ?? [];
    marketplaceItemStats.averagePrices = parser.averagePrices ?? [];
    marketplaceItemStats.soldAmounts = parser.soldAmounts ?? [];
    marketplaceItemStats.lowestCurrentPrice = parser.lowestCurrentPrice;
    marketplaceItemStats.suggestedPrice = parser.suggestedPrice;
    this._marketPlace?.setNftItemStats(marketplaceItemStats);
  }, "onNftMarketplaceItemStats");
  onMarketplaceItemStats = __name((e) => {
    let parser = e.getParser();
    let marketplaceItemStats = new MarketplaceItemStats();
    marketplaceItemStats.averagePrice = parser.averagePrice;
    marketplaceItemStats.offerCount = parser.offerCount;
    marketplaceItemStats.historyLength = parser.historyLength;
    marketplaceItemStats.dayOffsets = parser.dayOffsets;
    marketplaceItemStats.averagePrices = parser.averagePrices;
    marketplaceItemStats.soldAmounts = parser.soldAmounts;
    marketplaceItemStats.furniCategoryId = parser.furniCategoryId;
    marketplaceItemStats.furniTypeId = parser.furniTypeId;
    marketplaceItemStats.lowestCurrentPrice = parser.lowestCurrentPrice;
    marketplaceItemStats.suggestedPrice = parser.suggestedPrice;
    if (this._marketPlace) {
      this._marketPlace.itemStats = marketplaceItemStats;
    }
  }, "onMarketplaceItemStats");
  onMarketPlaceOffers = __name((e) => {
    this._clubBuyController?.onOffers(e.getParser());
  }, "onMarketPlaceOffers");
  onClubExtendOffer = __name((e) => {
    this._clubExtendController?.onOffer(e);
  }, "onClubExtendOffer");
  onClubGiftInfo = __name((e) => {
    let parser = e.getParser();
    let r = [];
    for (let a of parser.offers) {
      let offer = this.createOffer(a);
      if (offer != null) {
        r.push(offer);
      }
    }
    this._clubGiftController?.setInfo(parser.daysUntilNextGift, parser.giftsAvailable, r, parser.giftData);
  }, "onClubGiftInfo");
  onGuildMemberships = __name((e) => {
    this._groupMembershipsController?.onGuildMembershipsMessageEvent(e);
  }, "onGuildMemberships");
  onBuildersClubSubscriptionStatus = __name((e) => {
    let parser = e.getParser();
    this._builderFurniLimit = parser.furniLimit;
    this._builderMaxFurniLimit = parser._maxFurniLimit;
    this._builderSecondsLeft = parser.secondsLeft;
    this._builderMembershipUpdateTime = getTimer();
    this._builderSecondsLeftWithGrace = parser._secondsLeftWithGrace;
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
    let offerData = e.getParser().offerData;
    let a = offerData?.products?.[0] ?? null;
    if (offerData == null || a == null) return;
    if (a.uniqueLimitedItem) {
      this._catalogViewer?.currentPage?.updateLimitedItemsLeft(offerData.offerId, a.uniqueLimitedItemsLeft);
    }
    let offer = this.createOffer(offerData);
    if (!(offer == null || this._catalogViewer?.currentPage == null)) {
      offer.page = this._catalogViewer.currentPage;
      this._catalogViewer.currentPage.dispatchWidgetEvent(new SelectProductEvent(offer));
      if (offer.product?.productType === ProductTypeEnum.PRODUCT_TYPE_ITEM) {
        this._catalogViewer.currentPage.dispatchWidgetEvent(
          new SetExtraPurchaseParameterEvent(offer.product.extraParam),
        );
      }
      if (this._isPlacingFurni && this._offerInFurniPlacing != null) {
        this._offerInFurniPlacing = offer;
      }
    }
  }, "onProductOffer");
  onNftStorePurchase = __name((e) => {
    if (e.getParser().result === 1)
      this._windowManager?.alert("${catalog.alert.purchaseerror.title}", "${notification.nft.purchase.error}", 0, null);
    else {
      let productInfo = (this._confirmationDialog?.getNftImage() ?? null)?.productInfo ?? null;
      let s =
        productInfo != null ? (this._collectiblesController?.getProductName(productInfo) ?? "unknown") : "unknown";
      let localizationWithParams =
        this._localization?.getLocalizationWithParams("notifications.text.purchase.ok", "", "productName", s) ??
        `Purchased ${s}`;
      this._notifications?.addItem(localizationWithParams, NotificationType.INFO, "icon_curator_stamp_large_png");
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
    let localization = this._localization?.getLocalization(t, t) ?? t;
    this._notifications?.addItem(localization, NotificationType.LTD);
  }, "onLtdRaffleResult");
  onApproveNameResult = __name((e) => {
    if (this._catalogViewer == null) return;
    let parser = e.getParser();
    this._catalogViewer.dispatchWidgetEvent(
      new CatalogWidgetApproveNameResultEvent(parser.result, parser.nameValidationInfo),
    );
  }, "onApproveNameResult");
  onSellablePalettes = __name((e) => {
    let parser = e.getParser();
    this._sellablePetPalettes.remove(parser.productCode);
    let sellablePalettes = parser.sellablePalettes;
    if (sellablePalettes.length !== 0) {
      this._sellablePetPalettes.add(parser.productCode, sellablePalettes.slice());
      this._catalogViewer?.dispatchWidgetEvent(
        new CatalogWidgetSellablePetPalettesEvent(parser.productCode, sellablePalettes.slice()),
      );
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
    let parser = e.getParser();
    if (!(parser == null || this._recycler == null)) {
      this._recycler.setSystemStatus(parser.recyclerStatus, parser.recyclerTimeoutSeconds);
    }
  }, "onRecyclerStatus");
  onRecyclerFinished = __name((e) => {
    let parser = e.getParser();
    if (!(parser == null || this._recycler == null)) {
      this._recycler.setFinished(parser.recyclerFinishedStatus, parser.prizeId);
    }
  }, "onRecyclerFinished");
  onRecyclerPrizes = __name((e) => {
    let parser = e.getParser();
    if (!(parser == null || this._recycler == null)) {
      this._recycler.storePrizeTable(parser.prizeLevels);
    }
  }, "onRecyclerPrizes");
  onSnowWarGameTokenOffer = __name((e) => {
    let parser = e.getParser();
    this._snowWarTokensOffer = null;
    this._snowWarTokensOffer2 = null;
    this._snowWarTokensOffer3 = null;
    for (let r of parser.offers) {
      let gameTokensOffer = new GameTokensOffer(
        r.offerId,
        r.localizationId,
        r.priceInCredits,
        r.priceInActivityPoints,
        r.activityPointType,
      );
      switch (r.localizationId) {
        case HabboCatalog.GET_SNOWWAR_TOKENS:
          this._snowWarTokensOffer = gameTokensOffer;
          break;
        case HabboCatalog.GET_SNOWWAR_TOKENS2:
          this._snowWarTokensOffer2 = gameTokensOffer;
          break;
        case HabboCatalog.GET_SNOWWAR_TOKENS3:
          this._snowWarTokensOffer3 = gameTokensOffer;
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
    let name =
      (this._roomSessionManager?.getSession(e.roomId) ?? null)?.userDataManager.getUserDataByIndex(e.objectId)?.name ??
      null;
    this._offerPlacingCallbackReceiver?.onDragAndDropDone(true, name);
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
    let offerInFurniPlacing = this._offerInFurniPlacing;
    let product = offerInFurniPlacing.product;
    let offerPlacingCallbackReceiver = this._offerPlacingCallbackReceiver;
    let s = e.placedInRoom;
    if (e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM)
      switch (offerInFurniPlacing.product?.furnitureData?.className ?? "") {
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
      offerInFurniPlacing,
    );
    offerPlacingCallbackReceiver?.onDragAndDropDone(true, null);
    if (this._catalogType === CatalogType.NORMAL && product != null) {
      switch (e.category) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          this._roomEngine?.addObjectFurniture(
            e.roomId,
            e.objectId,
            product.productClassId,
            new Vector3d(e.x, e.y, e.z),
            new Vector3d(e.direction, 0, 0),
            0,
            new LegacyStuffData(),
          );
          break;
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          switch (product.furnitureData?.className) {
            case "floor":
            case "wallpaper":
            case "landscape":
              this.updateRoom(product.furnitureData.className, product.extraParam);
              break;
            default:
              this._roomEngine?.addObjectWallItem(
                e.roomId,
                e.objectId,
                product.productClassId,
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
      let o = offerInFurniPlacing.page?.pageId ?? -1;
      switch (
        (o === CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH &&
          (o =
            (this.currentCatalogNavigator?.getNodesByOfferId(offerInFurniPlacing.offerId, true) ?? null)?.[0]?.pageId ??
            o),
        e.category)
      ) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          this.send(
            new BuildersClubPlaceRoomItemMessageComposer(
              o,
              offerInFurniPlacing.offerId,
              offerInFurniPlacing.product?.extraParam ?? "",
              e.x,
              e.y,
              e.direction,
            ),
          );
          break;
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          this.send(
            new BuildersClubPlaceWallItemMessageComposer(
              o,
              offerInFurniPlacing.offerId,
              offerInFurniPlacing.product?.extraParam ?? "",
              e.wallLocation,
            ),
          );
          break;
      }
      if (this._keepPlacingAfterPurchase) {
        this.requestSelectedItemToMover(offerPlacingCallbackReceiver, offerInFurniPlacing, true);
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
      let roomObjectCount = this._roomEngine.getRoomObjectCount(e.roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
      for (let i = 0; i < roomObjectCount; i++) {
        let roomObjectWithIndex = this._roomEngine.getRoomObjectWithIndex(
          e.roomId,
          i,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        );
        let s = roomObjectWithIndex != null ? e.userDataManager.getUserDataByIndex(roomObjectWithIndex.getId()) : null;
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
  dispatchRoomChangedToCatalogPage(catalogWindowState) {
    catalogWindowState?.catalogViewer?.currentPage?.dispatchWidgetEvent(
      new CatalogWidgetEvent(CatalogWidgetEventEnum.ROOM_CHANGED),
    );
  }
  dispatchBuilderSubscriptionUpdatedToCatalogPages() {
    for (let e of this._catalogStates?.values() ?? [])
      e.catalogViewer?.currentPage?.dispatchWidgetEvent(
        new CatalogWidgetEvent(CatalogWidgetEventEnum.BUILDER_SUBSCRIPTION_UPDATED),
      );
  }
  refreshBuilderStatus() {
    if (this._localization == null) return;
    let builderSecondsLeft = this.builderSecondsLeft;
    let builderSecondsLeftWithGrace = this.builderSecondsLeftWithGrace;
    if (this._isBuilderMember && builderSecondsLeft <= 0 && builderSecondsLeftWithGrace > 0) {
      this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_BUILDER_MEMBERSHIP_IN_GRACE));
    } else {
      if (this._isBuilderInGrace && builderSecondsLeftWithGrace <= 0) {
        this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_BUILDER_MEMBERSHIP_EXPIRED));
      }
    }
    this._isBuilderMember = builderSecondsLeft > 0;
    this._isBuilderInGrace = builderSecondsLeftWithGrace > 0;
    let r = `builder.header.status.${this._isBuilderMember ? "member" : this._isBuilderInGrace ? "grace" : "trial"}`;
    let localization = this._localization.getLocalization(r);
    this._localization.registerParameter("builder.header.title", "bcstatus", localization);
    let s = this._isBuilderMember
      ? FriendlyTime.getFriendlyTime(this._localization, builderSecondsLeft)
      : this._isBuilderInGrace
        ? FriendlyTime.getFriendlyTime(this._localization, builderSecondsLeftWithGrace)
        : localization;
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
      let property = this.getProperty("link.format.duckets");
      if (property !== "") {
        this._windowManager?.alert(
          "${catalog.alert.external.link.title}",
          "${catalog.alert.external.link.desc}",
          0,
          this.onExternalLink,
        );
        HabboWebTools.navigateToURL(property, "habboMain");
      }
    }
  }, "noDucketsConfirmDialogEventProcessor");
  onExternalLink = __name((...e) => {
    e[0].dispose();
  }, "onExternalLink");
  resetObjectMover(e = true) {
    if (e && this._isPlacingFurni) {
      let catalogState = this.getCatalogState(this._catalogType);
      this.showMainWindow(catalogState);
      this.dispatchRoomChangedToCatalogPage(catalogState);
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
