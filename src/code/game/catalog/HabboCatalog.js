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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this.initFields();
    this._utils = new HabboCatalogUtils(this);
    this._videoOffers = new VideoOfferManager(this);
    this._collectorHub = {
      getProductName: __name(
        (productDisplayInfo) =>
          this.getProductData(productDisplayInfo.itemTypeId)?.name ?? productDisplayInfo.itemTypeId,
        "getProductName",
      ),
      getProductType: __name((productDisplayInfo) => productDisplayInfo.itemTypeId, "getProductType"),
      itemAddedToInventory: __name((itemTypeId, itemId, isWallItem) => {}, "itemAddedToInventory"),
      itemRemovedFromInventory: __name((itemTypeId, itemId, isWallItem) => {}, "itemRemovedFromInventory"),
    };
    this._earnings = new EarningsController(context, 0, assetLibraryCollection);
    this._clubCenter = new HabboClubCenter(context, 0, assetLibraryCollection);
    this._collectiblesController = new CollectiblesController(context, 0, assetLibraryCollection);
    this._specialItemsController = new SpecialItemsController(context, 0, assetLibraryCollection);
    this._collectorHub = this._collectiblesController;
    context.attachComponent?.(this._clubCenter, [new IIDHabboClubCenter()]);
    context.attachComponent?.(this._earnings, [new IIDVaultController()]);
    context.attachComponent?.(this._collectiblesController, [new IIDCollectiblesController()]);
    this._habbiconController = new HabbiconController(context, 0, assetLibraryCollection);
    context.attachComponent?.(this._habbiconController, [new IIDHabbiconController()]);
    context.attachComponent?.(this._specialItemsController, [new IIDSpecialItemsController()]);
    context.attachComponent(new CursedDragonAdoptionController(context, 0, assetLibraryCollection), [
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
        [{ type: SessionDataEvent.FURNITURE_NAMES_CHANGED, callback: this.onFurnitureNamesChanged.bind(this) }],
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
      if (this._messageEvents != null && this._communication != null)
        for (let messageEvent of this._messageEvents)
          this._communication.removeHabboConnectionMessageEvent(messageEvent);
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
  getActivityPointName(activityPointType) {
    let property = this.getProperty(`activitypoint.name.${activityPointType}`);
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
  openCatalogPage(pageName, requestedCatalogType = null) {
    let catalogType = requestedCatalogType ?? CatalogType.NORMAL;
    this.toggleCatalog(catalogType, true, false);
    let catalogState = this.ensureCatalogState(catalogType);
    if (!this._initialized || catalogState.catalogNavigator == null || !catalogState.catalogNavigator.initialized) {
      catalogState._requestedPage.requestByName = pageName;
      return;
    }
    catalogState.catalogNavigator.openPage(pageName);
  }
  openRoomAdsExtendPage(pageName, name, description, roomName, expirationTime, categoryId) {
    let lastPageRequestId = this.getCatalogState(CatalogType.NORMAL)?.lastPageRequestId ?? -1;
    let activeRoomId = this._roomEngine?.activeRoomId ?? 0;
    let roomAdPurchaseData = new RoomAdPurchaseData();
    roomAdPurchaseData.name = name;
    roomAdPurchaseData.extended = true;
    roomAdPurchaseData.extendedFlatId = activeRoomId;
    roomAdPurchaseData.description = description;
    roomAdPurchaseData.flatId = activeRoomId;
    roomAdPurchaseData.roomName = roomName;
    roomAdPurchaseData.expirationTime = expirationTime;
    roomAdPurchaseData.categoryId = categoryId;
    this._roomAdPurchaseData = roomAdPurchaseData;
    this.openCatalogPage(pageName);
    if (this.currentCatalogNavigator?.getNodeByName(pageName)?.pageId === lastPageRequestId) {
      this.getRoomAdsPurchaseInfo();
    }
  }
  openCatalogPageById(pageId, offerId, requestedCatalogType = null) {
    let catalogType = requestedCatalogType ?? CatalogType.NORMAL;
    let catalogState = this.getCatalogState(catalogType);
    if (this._initialized && catalogState?.catalogNavigator?.initialized) {
      this.toggleCatalog(catalogType, true, false);
      catalogState.catalogViewer?.setForceRefresh();
      catalogState.catalogNavigator.openPageById(pageId, offerId);
      return;
    }
    this.toggleCatalog(catalogType);
    let pendingCatalogState = this.ensureCatalogState(catalogType);
    pendingCatalogState._requestedPage.requestById = pageId;
    pendingCatalogState._requestedPage.requestedOfferId = offerId;
  }
  openCatalogPageByOfferId(offerId, requestedCatalogType = null) {
    let catalogType = requestedCatalogType ?? CatalogType.NORMAL;
    let catalogState = this.getCatalogState(catalogType);
    if (this._initialized && catalogState?.catalogNavigator?.initialized) {
      this.toggleCatalog(catalogType, true, false);
      catalogState.catalogViewer?.setForceRefresh();
      catalogState.catalogNavigator.openPageByOfferId(offerId);
      return;
    }
    this.toggleCatalog(catalogType);
    let pendingCatalogState = this.ensureCatalogState(catalogType);
    pendingCatalogState._requestedPage.requestById = CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH;
    pendingCatalogState._requestedPage.requestedOfferId = offerId;
  }
  redeemVoucher(voucherCode) {
    if (voucherCode !== "") {
      this.send(new RedeemVoucherMessageComposer(voucherCode));
    }
  }
  sendGetProductOffer(offerId) {
    this.send(new GetProductOfferComposer(offerId));
  }
  loadCatalogPage(pageId, offerId, catalogType) {
    let catalogState = this.ensureCatalogState(catalogType);
    catalogState.lastPageRequestId = pageId;
    if (getPrivateMarketplacePage(pageId) != null) {
      this.setCatalogBusy(catalogType, false);
      catalogState.catalogViewer?.showCatalogPage(
        pageId,
        "marketplace_private",
        new PageLocalization([], []),
        [],
        -1,
        false,
      );
      return;
    }
    this.setCatalogBusy(catalogType, true);
    this.send(new GetCatalogPageComposer(pageId, offerId, catalogType));
  }
  getProductData(productCode) {
    return this._sessionDataManager?.getProductData(productCode) ?? null;
  }
  getFurnitureData(furniId, productType) {
    return this._sessionDataManager == null
      ? null
      : productType === ProductTypeEnum.PRODUCT_TYPE_STUFF
        ? this._sessionDataManager.getFloorItemData(furniId)
        : productType === ProductTypeEnum.PRODUCT_TYPE_ITEM
          ? this._sessionDataManager.getWallItemData(furniId)
          : null;
  }
  getFurnitureDataByName(furniName, productType, unused = 0) {
    return this._sessionDataManager == null
      ? null
      : productType === ProductTypeEnum.PRODUCT_TYPE_STUFF
        ? this._sessionDataManager.getFloorItemDataByName(furniName)
        : productType === ProductTypeEnum.PRODUCT_TYPE_ITEM
          ? this._sessionDataManager.getWallItemDataByName(furniName)
          : null;
  }
  displayProductIcon(productType, typeId, bitmapWrapperController) {
    this._utils.displayProductIcon(productType, typeId, bitmapWrapperController);
  }
  getPixelEffectIcon(effectId) {
    return (
      this._inventory?.assets?.getAssetByName(`fx_icon_${effectId}_png`)?.content?.clone() ??
      new BitmapData(1, 1, true, 16777215)
    );
  }
  getSubscriptionProductIcon(productClassId) {
    return this.assets.getAssetByName("icon_hc")?.content?.clone() ?? new BitmapData(1, 1, true, 16777215);
  }
  getMintTokenProductIcon() {
    return this.assets.getAssetByName("minting_token_large")?.content?.clone() ?? new BitmapData(1, 1, true, 16777215);
  }
  getSeasonalCurrencyActivityPointType() {
    return this.getInteger("seasonalcurrencyindicator.currency", 1);
  }
  getPublicMarketPlaceOffers(
    minPrice,
    maxPrice,
    searchString,
    sortOrder,
    combineUniques = true,
    offerSource = MarketplaceOfferSource.ALL,
  ) {
    this.send(
      new GetMarketplaceOffersMessageComposer(minPrice, maxPrice, searchString, sortOrder, combineUniques, offerSource),
    );
  }
  getOwnMarketPlaceOffers(category = MarketPlaceOfferState.OPEN) {
    this.send(new GetMarketplaceOwnOffersMessageComposer(category));
  }
  getRecyclerStatus() {
    this.send(new GetRecyclerStatusMessageComposer());
  }
  getRecyclerPrizes() {
    this.send(new GetRecyclerPrizesMessageComposer());
  }
  buyNftMarketplaceOffer(productCode, price) {
    this.send(new BuyNftMarketplaceOfferMessageComposer(productCode, price));
  }
  buyMarketPlaceOffer(offerId) {
    this.send(new BuyMarketplaceOfferMessageComposer(offerId));
  }
  cancelMarketPlaceOffer(offerId) {
    this.send(new CancelMarketplaceOfferMessageComposer(offerId));
  }
  cancelAllMarketPlaceOffers() {
    this.send(new CancelAllMarketplaceOffersMessageComposer());
  }
  clearOwnMarketPlaceHistory(offerId) {
    this.send(new ClearMarketplaceOwnHistoryMessageComposer(offerId));
  }
  getMarketplaceItemStats(category, furniId, extraData = null) {
    this.send(new GetMarketplaceItemStatsComposer(category, furniId, extraData));
  }
  getHabboClubOffers(requestSource) {
    this.send(new GetClubOffersMessageComposer(requestSource));
  }
  getRoomAdsPurchaseInfo() {
    this.send(new GetRoomAdPurchaseInfoComposer());
  }
  purchaseProduct(pageId, offerId, extraData = "", quantity = 1) {
    let roomAdPurchaseData = this._roomAdPurchaseData;
    if (roomAdPurchaseData != null && roomAdPurchaseData.offerId === offerId) {
      if (
        roomAdPurchaseData.extended &&
        roomAdPurchaseData.expirationTime != null &&
        roomAdPurchaseData.expirationTime.getTime() < Date.now()
      ) {
        roomAdPurchaseData.extended = false;
      }
      this.send(
        new PurchaseRoomAdMessageComposer(
          pageId,
          offerId,
          roomAdPurchaseData.flatId,
          roomAdPurchaseData.name ?? "",
          roomAdPurchaseData.extended,
          roomAdPurchaseData.description,
          roomAdPurchaseData.categoryId,
        ),
      );
      return;
    }
    this.send(new PurchaseFromCatalogComposer(pageId, offerId, extraData, quantity));
  }
  purchaseProductAsGift(
    pageId,
    offerId,
    extraData,
    receiverName,
    message,
    stuffType,
    boxType,
    ribbonType,
    showPurchaserName = false,
  ) {
    this.send(
      new PurchaseFromCatalogAsGiftComposer(
        pageId,
        offerId,
        extraData,
        receiverName,
        message,
        stuffType,
        boxType,
        ribbonType,
        showPurchaserName,
      ),
    );
  }
  sendRecycleItems(itemIds) {
    this.send(new RecycleItemsMessageComposer(itemIds));
  }
  purchaseVipMembershipExtension(offerId) {
    this.send(new PurchaseVipMembershipExtensionComposer(offerId));
  }
  purchaseBasicMembershipExtension(offerId) {
    this.send(new PurchaseBasicMembershipExtensionComposer(offerId));
  }
  buySnowWarTokensOffer(tokensOfferKey) {
    let gameTokensOffer = this.getGameTokensOffer(tokensOfferKey);
    if (gameTokensOffer != null) {
      this.showPurchaseConfirmation(gameTokensOffer, -1, gameTokensOffer.localizationId, 1, null);
      return;
    }
    this.send(new GetSnowWarGameTokensOfferComposer());
  }
  purchaseGameTokensOffer(tokensOfferKey) {
    let gameTokensOffer = this.getGameTokensOffer(tokensOfferKey);
    if (gameTokensOffer != null) {
      this.send(new PurchaseSnowWarGameTokensOfferComposer(gameTokensOffer.offerId));
    }
  }
  purchaseMintTokens(offerId, extraParameter) {
    this.send(new PurchaseMintTokenMessageComposer(offerId, extraParameter));
  }
  purchaseNftOffer(productCode, extraParameter) {
    this.send(new NftStorePurchaseMessageComposer(productCode, extraParameter));
  }
  purchaseOffer(offerId, extraData = "", quantity = 1) {
    let pageId =
      (this.getCatalogNavigator(CatalogType.NORMAL)?.getNodesByOfferId(offerId, true) ?? null)?.[0]?.pageId ?? -1;
    if (pageId >= 0) {
      this.purchaseProduct(pageId, offerId, extraData, quantity);
    }
  }
  purchaseWillBeGift(purchaseWillBeGift) {
    this._purchaseWillBeGift = purchaseWillBeGift;
  }
  approveName(name, type) {
    this.send(new ApproveNameMessageComposer(name, type));
  }
  getSellablePetPalettes(productCode) {
    let value = this._sellablePetPalettes.getValue(productCode) ?? null;
    return value != null ? value.slice() : (this.send(new GetSellablePetPalettesComposer(productCode)), null);
  }
  rememberPageDuringVipPurchase(pageId) {
    let nodeById = this.currentCatalogNavigator?.getNodeById(pageId) ?? null;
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
  showPurchaseConfirmation(
    offer,
    pageId,
    extraParameter,
    quantity,
    stuffData,
    unused = null,
    unused2 = true,
    giftReceiverName = null,
    bitmapData = null,
  ) {
    if (pageId === CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH) {
      let offerNode = this.currentCatalogNavigator?.getNodesByOfferId(offer.offerId, true)?.[0] ?? null;
      if (offerNode != null) {
        pageId = offerNode.pageId;
      }
    }
    if (this.isHabbiconOfferOwned(offer)) {
      this.showHabbiconAlreadyOwnedAlert();
      return;
    }
    let creditPrice = this.multiplePurchaseEnabled
      ? this._utils.calculateBundlePrice(true, offer.priceInCredits, quantity)
      : offer.priceInCredits;
    let activityPointPrice = this.multiplePurchaseEnabled
      ? this._utils.calculateBundlePrice(true, offer.priceInActivityPoints, quantity)
      : offer.priceInActivityPoints;
    let isGameTokensOffer = offer instanceof GameTokensOffer;
    if (creditPrice > 0 && creditPrice > this._purse.credits && !isGameTokensOffer) {
      this.showNotEnoughCreditsAlert();
      return;
    }
    if (
      activityPointPrice > 0 &&
      activityPointPrice > this._purse.getActivityPointsForType(offer.activityPointType) &&
      !isGameTokensOffer
    ) {
      this.showNotEnoughActivityPointsAlert(offer.activityPointType);
      return;
    }
    if (
      offer instanceof Offer ||
      this._purchaseWillBeGift ||
      offer instanceof GameTokensOffer ||
      offer instanceof MintTokenPurchaseOffer ||
      offer instanceof NftStorePurchaseOffer
    ) {
      if (this._confirmationDialog == null || this._confirmationDialog.disposed) {
        if (this._localization == null || this._roomEngine == null) return;
        this._confirmationDialog = new PurchaseConfirmationDialog(this._localization, this.assets);
      }
      let friendNames = this._friendList?.getFriendNames() ?? [];
      let receiverName = giftReceiverName;
      if (receiverName == null) {
        receiverName = this._giftReceiver;
      }
      this._confirmationDialog.showOffer(
        this,
        this._roomEngine,
        offer,
        pageId,
        extraParameter,
        quantity,
        stuffData,
        friendNames,
        receiverName,
        bitmapData,
      );
    } else if (offer instanceof ClubBuyOfferData) {
      if (pageId === -1) {
        let nodeByName = this.currentCatalogNavigator?.getNodeByName(CatalogPageName.CATALOG_PAGE_CLUB) ?? null;
        if (nodeByName != null) {
          pageId = nodeByName.pageId;
        }
      }
      if (pageId >= 0) {
        this._clubBuyController?.showConfirmation(offer, pageId);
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
  showNotEnoughActivityPointsAlert(activityPointType) {
    let activityPointName = this.getActivityPointName(activityPointType);
    let localizationWithParams = this.localization.getLocalizationWithParams(
      "catalog.alert.notenough.activitypoints.title",
      "",
      "currencyname",
      activityPointName,
    );
    let descriptionText = this.localization.getLocalizationWithParams(
      "catalog.alert.notenough.activitypoints.description",
      "",
      "currencyname",
      activityPointName,
    );
    if (activityPointType === ActivityPointTypeEnum.DUCKET) {
      this._windowManager?.confirm(
        localizationWithParams,
        descriptionText,
        0,
        this.noDucketsConfirmDialogEventProcessor,
      );
    } else {
      this._windowManager?.alert(localizationWithParams, descriptionText, 0, this.alertDialogEventProcessor);
    }
  }
  setImageFromAsset(windowModel, assetName, callback) {
    if (assetName === "") return;
    let asset = this.assets.getAssetByName(assetName);
    if (asset?.content instanceof BitmapData) {
      if (windowModel != null) {
        HabboCatalog.setElementImageCentered(windowModel, asset.content);
      }
      return;
    }
    let assetFromFile = this.assets.loadAssetFromFile(
      assetName,
      new URLRequest(`${this.imageGalleryHost}${assetName}.png`),
      "image/png",
    );
    if (callback != null) {
      assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, callback);
    }
  }
  setLeftPaneVisibility(visible) {
    let navigationContainer = this._mainContainer?.findChildByName("navigationContainer");
    if (navigationContainer != null) {
      navigationContainer.visible = visible;
    }
    let searchContainer = this._mainContainer?.findChildByName("searchContainer");
    if (searchContainer != null) {
      searchContainer.visible = visible;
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
  isHabbiconOwned(habbiconId) {
    return !this.getBoolean("habbicons.enabled") || this._habbiconController == null
      ? false
      : this._habbiconController.tryGetOwnedHabbicon(habbiconId) != null;
  }
  showHabbiconAlreadyOwnedAlert() {
    this._windowManager?.alert(
      "${catalog.alert.purchaseerror.title}",
      "${habbicon.catalog.already_owned}",
      0,
      this.alertDialogEventProcessor,
    );
  }
  setupInventoryForRecycler(active) {
    this._inventory?.setupRecycler(active);
  }
  useNonTabbedCatalog(catalogType = null) {
    return catalogType === CatalogType.BUILDER ? true : this.getBoolean("client.desktop.use.non.tabbed.catalog");
  }
  verifyClubLevel(clubLevel = HabboClubLevelEnum.CLUB) {
    return (this._sessionDataManager?.clubLevel ?? 0) >= clubLevel ? true : (this.openClubCenter(), false);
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
    let objectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    switch (offerInFurniPlacing.product.productType) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        objectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        objectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM;
        break;
      default:
        return;
    }
    if (
      this._roomEngine.initializeRoomObjectInsert(
        RoomObjectPlacementSource.CATALOG,
        -offerInFurniPlacing.offerId,
        objectCategory,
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
  returnInventoryFurniFromRecycler(furniId) {
    return this._inventory?.returnInventoryFurniFromRecycler(furniId) ?? false;
  }
  syncPlacedOfferWithPurchase(unknownIHabboCatalog1) {
    if (
      this._placedObjectPurchaseData != null &&
      this._placedObjectPurchaseData.offerId !== unknownIHabboCatalog1.offerId
    ) {
      this.resetPlacedOfferData();
    }
  }
  reset(skipProductDataLoad = false) {
    this._initialized = false;
    this._catalogViewer = null;
    this._mainContainer = null;
    if (this._catalogStates != null) {
      for (let catalogState of this._catalogStates.values()) catalogState.dispose();
      this._catalogStates = null;
    }
    this._catalogNavigators.clear();
    if (this._keyUpSearchTimer != null) {
      this._keyUpSearchTimer.stop();
      this._keyUpSearchTimer.removeEventListener(TimerEvent.TIMER, this.onKeyUpSearchTimer);
      this._keyUpSearchTimer = null;
    }
    if (!(skipProductDataLoad || (this._sessionDataManager?.loadProductData(this) ?? false))) {
      this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_NOT_READY));
    }
  }
  resetPlacedOfferData(skipObjectMoverReset = false) {
    if (!skipObjectMoverReset) {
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
  updateRoom(propertyType, propertyValue) {
    let roomEngine = this._roomEngine;
    if (roomEngine == null) return;
    let activeRoomId = roomEngine.activeRoomId;
    let roomStringValue = roomEngine.getRoomStringValue(activeRoomId, RoomObjectVariableEnum.ROOM_WALL_TYPE) || "101";
    let floorType = roomEngine.getRoomStringValue(activeRoomId, RoomObjectVariableEnum.ROOM_FLOOR_TYPE) || "101";
    let landscapeType =
      roomEngine.getRoomStringValue(activeRoomId, RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE) || "1.1";
    roomEngine.updateObjectRoom(
      activeRoomId,
      propertyType === "floor" ? propertyValue : floorType,
      propertyType === "wallpaper" ? propertyValue : roomStringValue,
      propertyType === "landscape" ? propertyValue : landscapeType,
      true,
    );
  }
  furniDataReady() {
    this._furnitureData = this._sessionDataManager?.getFurniData(this) ?? null;
    this._searchEntriesDirty = true;
    this._furniSearchIndex = null;
  }
  onFurnitureNamesChanged() {
    this.furniDataReady();
    for (let stateEntry of this._catalogStates?.values() ?? []) {
      let currentPage = stateEntry.catalogViewer?.currentPage;
      if (currentPage?.mode === CatalogPage.MODE_SEARCH) {
        stateEntry.isSearchRefreshPending = true;
      } else {
        currentPage?.refreshProductNames();
      }
    }
    let catalogState = this.getCatalogState(this._catalogType);
    if (catalogState != null && this.isMainWindowVisible(catalogState)) {
      this.refreshPendingSearch(catalogState);
    }
  }
  refreshPendingSearch(catalogState) {
    if (catalogState.isSearchRefreshPending) {
      catalogState.isSearchRefreshPending = false;
      if (catalogState.catalogViewer?.currentPage?.mode === CatalogPage.MODE_SEARCH) {
        this.performSearch(this.getSearchInputText(), true);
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
  update(elapsed) {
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
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2))
      switch (parts[1]) {
        case "open":
          if (parts.length > 2) {
            this.openCatalogPage(parts[2] ?? "");
          } else {
            this.openCatalog();
          }
          break;
        case "warehouse":
          if (parts.length > 2) {
            this.openCatalogPage(parts[2] ?? "", CatalogType.BUILDER);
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
  getProperty(key, defaultValue) {
    if (typeof defaultValue == "string") {
      let property = super.getProperty(key);
      return property.length > 0 ? property : defaultValue;
    }
    return super.getProperty(key, defaultValue ?? null);
  }
  getCatalogNavigator(catalogType) {
    return this._catalogNavigators.get(catalogType) ?? null;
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
  openRentConfirmationWindow(furnitureData, isBuyout, rentRoomObjectId = -1, stripId = -1, fromCatalogue = false) {
    this._rentConfirmationWindow ??= new RentConfirmationWindow(this);
    this._rentConfirmationWindow.show(furnitureData, isBuyout, rentRoomObjectId, stripId, fromCatalogue);
  }
  itemAddedToInventory(productClassId, itemId, isWallItem) {
    if (
      this._placedObjectPurchaseData == null ||
      this._placedObjectPurchaseData.productClassId !== productClassId ||
      this._placedObjectPurchaseData.roomId !== (this._roomEngine?.activeRoomId ?? 0)
    )
      return;
    let objectId = itemId;
    let category = this._placedObjectPurchaseData.category;
    let wallLocation = this._placedObjectPurchaseData.wallLocation;
    let tileX = Math.trunc(this._placedObjectPurchaseData.x);
    let tileY = Math.trunc(this._placedObjectPurchaseData.y);
    let direction = Math.trunc(this._placedObjectPurchaseData.direction);
    switch (category) {
      case FurniCategory.FLOOR: {
        let roomStringValue =
          this._roomEngine?.getRoomStringValue(this._roomEngine.activeRoomId, RoomObjectVariableEnum.ROOM_FLOOR_TYPE) ??
          null;
        if (this._placedObjectPurchaseData.extraParameter !== roomStringValue) {
          this.send(new RequestRoomPropertySet(objectId));
        }
        break;
      }
      case FurniCategory.WALL_PAPER: {
        let roomStringValue =
          this._roomEngine?.getRoomStringValue(this._roomEngine.activeRoomId, RoomObjectVariableEnum.ROOM_WALL_TYPE) ??
          null;
        if (this._placedObjectPurchaseData.extraParameter !== roomStringValue) {
          this.send(new RequestRoomPropertySet(objectId));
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
          this.send(new RequestRoomPropertySet(objectId));
        }
        break;
      }
      default:
        this.send(new PlaceObjectMessageComposer(objectId, category, wallLocation, tileX, tileY, direction));
        break;
    }
    this.resetPlacedOfferData();
  }
  toggleCatalog(
    pendingToggleType,
    pendingToggleForceOpen = false,
    pendingToggleShowFrontPage = true,
    trigger = "manual",
  ) {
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
    let activeCatalogState = this.setActiveCatalogState(pendingToggleType);
    let wasMainWindowVisible = this.mainWindowVisible();
    let isSwitchingState = catalogState != null && catalogState !== activeCatalogState;
    if (activeCatalogState.catalogNavigator == null || !activeCatalogState.catalogNavigator.initialized) {
      this.refreshCatalogIndex(pendingToggleType);
    }
    if (isSwitchingState && catalogState != null && this.isMainWindowVisible(catalogState)) {
      this.hideMainWindow(catalogState, false);
    }
    if (!isSwitchingState && wasMainWindowVisible && !pendingToggleForceOpen) {
      this.hideMainWindow(activeCatalogState, true);
    } else {
      if (!wasMainWindowVisible || pendingToggleForceOpen || isSwitchingState) {
        if (pendingToggleType === CatalogType.BUILDER && trigger === "manual" && initialized && !wasMainWindowVisible) {
          this.send(new BuildersClubQueryFurniCountMessageComposer());
        }
        if (this._newAdditionsAvailable) {
          this._newAdditionsAvailable = false;
          this.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_NEW_ITEMS_HIDE));
          this.markNewAdditionPageOpened();
        }
        this.showMainWindow(activeCatalogState);
        if (
          pendingToggleShowFrontPage &&
          activeCatalogState.catalogViewer?.currentPage == null &&
          activeCatalogState.catalogNavigator?.initialized
        ) {
          activeCatalogState.catalogNavigator.showIndex();
          activeCatalogState.catalogNavigator.loadFrontPage();
        } else {
          if (activeCatalogState.catalogViewer?.currentPage != null) {
            this.dispatchRoomChangedToCatalogPage(activeCatalogState);
          }
        }
      }
    }
    if (this.mainWindowVisible() && this._mainContainer != null) {
      this._mainContainer.activate();
      this.focusSearchInput(this._mainContainer);
    }
    this.refreshCatalogWindowChrome(pendingToggleType, activeCatalogState.mainContainer);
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
  static setElementImageCentered(window, bitmapData) {
    let bitmapWrapper = window;
    if (bitmapWrapper != null) {
      if (bitmapWrapper.bitmap == null) {
        bitmapWrapper.bitmap = new BitmapData(window.width, window.height, true, 16777215);
      }
      bitmapWrapper.bitmap.fillRect(bitmapWrapper.bitmap.rect, 16777215);
      bitmapWrapper.bitmap.copyPixels(
        bitmapData,
        bitmapData.rect,
        new FlashPoint((window.width - bitmapData.width) / 2, (window.height - bitmapData.height) / 2),
        null,
        null,
        false,
      );
      window.invalidate();
    }
  }
  initCatalog(catalogType = null) {
    return this._initialized
      ? true
      : !this._productsReady || this._windowManager == null
        ? false
        : (this._furniDataRefreshNeeded && this.refreshFurniData(),
          this.createCatalogWindowStates(),
          this.setActiveCatalogState(catalogType ?? CatalogType.NORMAL),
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
  createCatalogWindowState(catalogType) {
    let existingState = this._catalogStates?.get(catalogType) ?? null;
    if (existingState != null) return existingState;
    let catalogWindowState = new CatalogWindowState(catalogType);
    catalogWindowState.mainContainer = this.createMainWindow(catalogType);
    if (catalogWindowState.mainContainer != null) {
      if (catalogType === CatalogType.BUILDER) {
        catalogWindowState.mainContainer.height += 15;
      }
      catalogWindowState.catalogNavigator = new CatalogNavigator(this, catalogWindowState.mainContainer, catalogType);
      catalogWindowState.catalogViewer = new CatalogViewer(
        this,
        catalogWindowState.mainContainer.findChildByName("layoutContainer"),
        catalogType,
      );
      this.setElementImageForContainer(catalogWindowState.mainContainer, "creditsIcon", "purse_coins_small");
      this.setElementImageForContainer(catalogWindowState.mainContainer, "pixelsIcon", "purse_pixels_small");
      this.setElementImageForContainer(catalogWindowState.mainContainer, "clubIcon", "purse_club_small");
    }
    this._catalogStates ??= new Map();
    this._catalogStates.set(catalogType, catalogWindowState);
    if (catalogWindowState.catalogNavigator != null) {
      this._catalogNavigators.set(catalogType, catalogWindowState.catalogNavigator);
    }
    return catalogWindowState;
  }
  createMainWindow(catalogType) {
    let catalogWindowAssetName = this.getCatalogWindowAssetName(catalogType);
    let windowAsset = this.assets.getAssetByName(catalogWindowAssetName);
    if (windowAsset?.content == null || this._windowManager == null) return null;
    let mainWindow = this._windowManager.buildFromXML(windowAsset.content, HabboCatalog.DESKTOP_WINDOW_LAYER);
    if (mainWindow == null) return null;
    let tags = Array.isArray(mainWindow.tags) ? mainWindow.tags.slice() : [];
    if (!tags.includes("habbo_catalog")) {
      tags.push("habbo_catalog");
    }
    mainWindow.tags = tags;
    mainWindow.position = this._storedWindowPosition.clone();
    mainWindow.visible = false;
    mainWindow.addEventListener(WindowEvent.WINDOW_EVENT_RELOCATE, this.onMainWindowRelocate.bind(this));
    if (mainWindow.parent != null) {
      mainWindow.parent.removeChild(mainWindow);
    }
    (mainWindow.findChildByName("titlebar_close_button") ?? mainWindow.findChildByTag("close"))?.addEventListener(
      WindowMouseEvent.CLICK,
      () => this.onWindowClose(),
    );
    let searchInput = mainWindow.findChildByName("search.input");
    if (searchInput != null) {
      let searchHandler = this.onSearchInputEvent.bind(this);
      searchInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, searchHandler);
      searchInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, searchHandler);
      searchInput.setSelection(0, searchInput.text.length);
      mainWindow
        .findChildByName("clear_search_button")
        ?.addEventListener(WindowMouseEvent.CLICK, this.onClearSearch.bind(this));
    }
    this.refreshCatalogWindowChrome(catalogType, mainWindow);
    return mainWindow;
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
      this.refreshPendingSearch(catalogWindowState));
  }
  hideMainWindow(catalogWindowState = null, closePage = true) {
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
        closePage && catalogWindowState.catalogViewer?.closeCurrentPage()),
      this._recycler != null &&
        this.getCurrentLayoutCode() === "recycler" &&
        (this._recycler.cancel(), this.setupInventoryForRecycler(false)),
      (this._doNotCloseAfterVipPurchase = false));
  }
  mainWindowVisible(catalogType = null) {
    return this.isMainWindowVisible(this.getCatalogState(catalogType ?? this._catalogType));
  }
  isMainWindowVisible(catalogWindowState) {
    return this._windowManager != null && catalogWindowState?.mainContainer?.parent != null;
  }
  getCatalogState(catalogType) {
    return this._catalogStates?.get(catalogType) ?? null;
  }
  ensureCatalogState(catalogType) {
    this._catalogStates ??= new Map();
    return this.getCatalogState(catalogType) ?? this.createCatalogWindowState(catalogType);
  }
  setActiveCatalogState(catalogType) {
    this._catalogType = catalogType;
    let catalogState = this.ensureCatalogState(catalogType);
    this._mainContainer = catalogState.mainContainer;
    this._catalogViewer = catalogState.catalogViewer;
    return catalogState;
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
      for (let catalogState of this._catalogStates.values())
        this.setCatalogWindowPosition(catalogState.mainContainer, this._storedWindowPosition);
  }
  onMainWindowRelocate(windowEvent) {
    if (!this._syncingWindowPositions) {
      this.storeCatalogWindowPosition(windowEvent.target);
    }
  }
  setCatalogWindowPosition(windowModel, position) {
    if (!(windowModel == null || position == null || (windowModel.x === position.x && windowModel.y === position.y))) {
      this._syncingWindowPositions = true;
      windowModel.position = position.clone();
      this._syncingWindowPositions = false;
    }
  }
  refreshCatalogIndex(catalogType) {
    this.send(new GetCatalogIndexComposer(catalogType));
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
      new PrivateMarketplaceOffersReceivedEvent((event) => {
        if (event instanceof PrivateMarketplaceOffersReceivedEvent) {
          this._marketPlace?.onPrivateOffers("received", event);
        }
      }),
    );
    this.addMessageEvent(
      new PrivateMarketplaceOffersSentEvent((event) => {
        if (event instanceof PrivateMarketplaceOffersSentEvent) {
          this._marketPlace?.onPrivateOffers("sent", event);
        }
      }),
    );
    this.addMessageEvent(
      new PrivateMarketplaceBuyOfferResultEvent((event) => {
        if (event instanceof PrivateMarketplaceBuyOfferResultEvent) {
          this._marketPlace?.onPrivateOfferBuyResult(event);
        }
      }),
    );
    this.addMessageEvent(
      new PrivateMarketplaceCancelOffersResultEvent((event) => {
        if (event instanceof PrivateMarketplaceCancelOffersResultEvent) {
          this._marketPlace?.onPrivateOfferCancelResult(event);
        }
      }),
    );
    this.addMessageEvent(new MarketPlaceOwnOffersEvent((event) => this.onMarketPlaceOwnOffers(event)));
    this.addMessageEvent(
      new NftMarketplaceBuyOfferResultEvent((event) => this._marketPlace?.onNftBuyOfferResult(event)),
    );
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
  createOffer(offerData, catalogType = this._catalogType) {
    let products = [];
    let productData = this.getProductData(offerData.localizationId);
    for (let productEntry of offerData.products) {
      let furnitureData = this.getFurnitureData(productEntry.furniClassId, productEntry.productType);
      products.push(
        new Product(
          productEntry.productType,
          productEntry.furniClassId,
          productEntry.extraParam,
          this.getProductCountOverride(offerData.localizationId, furnitureData, productEntry.productCount),
          productData,
          furnitureData,
          this,
          productEntry.uniqueLimitedItem,
          productEntry.uniqueLimitedItemSeriesSize,
          productEntry.uniqueLimitedItemsLeft,
        ),
      );
    }
    if (products.length === 0 && !HabboCatalogUtils.buildersClub(offerData.localizationId)) return null;
    let offer = new Offer(
      offerData.offerId,
      offerData.localizationId,
      offerData.isRent,
      offerData.priceInCredits,
      offerData.priceInActivityPoints,
      offerData.activityPointType,
      offerData.priceInSilver,
      offerData.giftable,
      offerData.clubLevel,
      products,
      offerData.bundlePurchaseAllowed,
      this,
    );
    return offer.productContainer != null && this.isOfferCompatibleWithCatalogType(offer, catalogType)
      ? offer
      : (offer.dispose(), null);
  }
  isOfferCompatibleWithCatalogType(offer, catalogType) {
    return (
      catalogType === CatalogType.NORMAL ||
      (offer.pricingModel !== Offer.PRICING_MODEL_BUNDLE && offer.pricingModel !== Offer.PRICING_MODEL_MULTI)
    );
  }
  getProductCountOverride(localizationId, furnitureData, productCount) {
    return (localizationId === "wf_storage_furni_bd" && furnitureData?.className === "wf_storage_furni1") ||
      (localizationId === "wf_storage_coins_bd" && furnitureData?.className === "wf_storage_coins2")
      ? 5
      : productCount;
  }
  updatePurse() {
    if (this._localization == null) return;
    this._localization.registerParameter("catalog.purse.creditbalance", "balance", String(this._purse.credits));
    this._localization.registerParameter(
      "catalog.purse.pixelbalance",
      "balance",
      String(this._purse.getActivityPointsForType(ActivityPointTypeEnum.DUCKET)),
    );
    let clubLocalizationKey = this._purse.hasClubLeft
      ? this._purse.isVIP
        ? "catalog.purse.vipdays"
        : "catalog.purse.clubdays"
      : "catalog.purse.club.join";
    if (this._purse.hasClubLeft) {
      this._localization.registerParameter(clubLocalizationKey, "days", String(this._purse.clubDays));
      this._localization.registerParameter(clubLocalizationKey, "months", String(this._purse.clubPeriods));
    }
    for (let catalogState of this._catalogStates?.values() ?? []) {
      let mainContainer = catalogState.mainContainer;
      if (mainContainer == null) continue;
      let clubText = mainContainer.findChildByName("clubText");
      if (clubText != null) {
        clubText.caption = this._localization.getLocalization(clubLocalizationKey);
      }
      let clubIcon = mainContainer.findChildByName("clubIcon");
      if (clubIcon != null) {
        clubIcon.style = this._purse.isVIP ? 20 : 19;
      }
    }
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }
  setElementImage(elementName, bitmapData) {
    this.setElementImageForContainer(this._mainContainer, elementName, bitmapData);
  }
  setElementImageForContainer(container, elementName, bitmapData) {
    let element = container?.findChildByName(elementName);
    let imageAsset = this.assets.getAssetByName(bitmapData);
    if (element != null && imageAsset?.content instanceof BitmapData) {
      HabboCatalog.setElementImageCentered(element, imageAsset.content);
    }
  }
  getGameTokensOffer(tokensOfferKey) {
    switch (tokensOfferKey) {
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
  getCatalogWindowAssetName(catalogType) {
    return this.useNonTabbedCatalog(catalogType) ? "catalog_ubuntu" : "catalog_ubuntu_with_tabs";
  }
  focusSearchInput(container) {
    let searchInput = container.findChildByName("search.input");
    if (searchInput != null) {
      searchInput.focus();
      searchInput.setSelection(0, searchInput.text.length);
    }
  }
  setCatalogBusy(catalogType, busy) {
    let mainContainer = this.getCatalogState(catalogType)?.mainContainer ?? null;
    if (mainContainer == null) return;
    mainContainer.caption = busy
      ? "${generic.loading}"
      : catalogType === CatalogType.NORMAL
        ? "${catalog.title}"
        : "${builder.catalog.title}";
    let waitingForResultsMask = mainContainer.findChildByName("search_waiting_for_results_mask");
    if (waitingForResultsMask != null) {
      waitingForResultsMask.visible = busy;
    }
  }
  refreshCatalogWindowChrome(catalogType, window) {
    if (window == null) return;
    let isNormalCatalog = catalogType === CatalogType.NORMAL;
    window.color = isNormalCatalog ? 4296112 : 16758076;
    window.caption = isNormalCatalog ? "${catalog.title}" : "${builder.catalog.title}";
    let catalogHeaderBackgroundBorder = window.findChildByName("catalog.header.background.border");
    if (catalogHeaderBackgroundBorder != null) {
      catalogHeaderBackgroundBorder.color = isNormalCatalog ? 4281819765 : 4283320388;
    }
    let catalogHeaderBackgroundBody = window.findChildByName("catalog.header.background.body");
    if (catalogHeaderBackgroundBody != null) {
      catalogHeaderBackgroundBody.color = isNormalCatalog ? 4279123794 : 4281149220;
    }
    let catalogModeHeader = window.findChildByName("catalog.mode.header");
    if (catalogModeHeader != null) {
      catalogModeHeader.visible = isNormalCatalog;
    }
    let builderHeader = window.findChildByName("builder.mode.header");
    if (builderHeader != null) {
      builderHeader.visible = !isNormalCatalog;
    }
  }
  onClearSearch(windowMouseEvent = null) {
    let searchInput = this._mainContainer?.findChildByName("search.input");
    if (searchInput == null || this._mainContainer == null) return;
    this._keyUpSearchTimer?.stop();
    searchInput.text = "";
    searchInput.setSelection(0, searchInput.text.length);
    searchInput.focus();
    let searchClearIcon = this._mainContainer.findChildByName("search.clear.icon");
    if (searchClearIcon != null) {
      searchClearIcon.assetUri = "common_small_pen";
    }
    let previousPageId = this._catalogViewer?.previousPageId ?? 0;
    if (previousPageId > 0 || getPrivateMarketplacePage(previousPageId) != null) {
      this.currentCatalogNavigator?.openPageById(previousPageId, -1);
    }
    let searchHelper = this._mainContainer.findChildByName("search.helper");
    if (searchHelper != null) {
      searchHelper.visible = true;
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
    let searchHelper = this._mainContainer.findChildByName("search.helper");
    if (searchHelper != null) {
      searchHelper.visible = target.text.length === 0;
    }
    let searchClearIcon = this._mainContainer.findChildByName("search.clear.icon");
    if (searchClearIcon != null) {
      searchClearIcon.assetUri = target.text.length > 0 ? "icons_close" : "common_small_pen";
    }
    if (target.text.length === 0) {
      this.onClearSearch();
    }
  }
  onKeyUpSearchTimer = __name(() => {
    this.performSearch(this.getSearchInputText());
  }, "onKeyUpSearchTimer");
  getSearchInputText() {
    return this._mainContainer?.findChildByName("search.input")?.text ?? "";
  }
  performSearch(searchText, productCode = false) {
    this._keyUpSearchTimer?.stop();
    if (this._furnitureData == null || searchText == null || searchText.length === 0) return;
    let catalogState = this.getCatalogState(this._catalogType);
    if (
      catalogState?.catalogNavigator == null ||
      catalogState.catalogViewer == null ||
      catalogState.mainContainer == null
    )
      return;
    catalogState.isSearchRefreshPending = false;
    this.ensureSearchEntries();
    let furniLines = [];
    let searchResults = [];
    let map = new Map();
    let normalizedSearchText = HabboCatalog.normalizeSearchText(searchText);
    let alphaNumericSearchText = StringUtil.toAlphaNumericLow(searchText, "tr");
    for (let searchEntry of this._searchEntries) {
      let furniData = searchEntry.furniData;
      if (
        (this._catalogType === CatalogType.BUILDER && !furniData.availableForBuildersClub) ||
        (this._catalogType === CatalogType.NORMAL && furniData.excludedFromDynamic) ||
        !HabboCatalog.matchesSearchEntry(searchEntry, normalizedSearchText, alphaNumericSearchText)
      )
        continue;
      let searchResultOffer = this.createSearchResultOffer(searchEntry);
      if (searchResultOffer != null) {
        this.addMatchingNodesForOffer(searchResultOffer.offerId, map);
        if (
          !HabboCatalog.isExcludedFromFurnitureSearchResults(furniData) &&
          (searchResults.push(searchResultOffer), searchResults.length >= HabboCatalog.MAX_SEARCH_RESULTS_LENGTH)
        )
          break;
      } else if (this._catalogType === CatalogType.BUILDER && furniData.furniLine !== "") {
        let normalizedFurniLine = HabboCatalog.normalizeSearchText(furniData.furniLine);
        if (normalizedFurniLine.length > 0 && !furniLines.includes(normalizedFurniLine)) {
          furniLines.push(normalizedFurniLine);
        }
      }
    }
    this._localization?.registerParameter("catalog.search.results", "count", searchResults.length.toString());
    this._localization?.registerParameter("catalog.search.results", "needle", searchText);
    let headerTitle = catalogState.mainContainer.findChildByName(PageLocalization.HEADER_TITLE);
    if (headerTitle != null) {
      headerTitle.caption = "${catalog.search.header}";
    }
    catalogState.catalogNavigator.deactivateCurrentNode();
    catalogState.catalogViewer.showSearchResults(searchResults, productCode);
    catalogState.catalogNavigator.filter(normalizedSearchText, furniLines, map);
  }
  ensureSearchEntries() {
    if (this._searchEntriesDirty) {
      this._searchEntries = [];
      if (this._furnitureData != null)
        for (let furniData of this._furnitureData) {
          let productCode = HabboCatalog.resolveSearchProductCode(furniData);
          let productName = "";
          if (this._productsReady && productCode.length > 0) {
            productName = this.getProductData(productCode)?.name ?? "";
          }
          let searchTerms = [];
          let localizedName = furniData.localizedName;
          let isTurkish = furniData.translationLanguage === "tr";
          if (!isTurkish) {
            HabboCatalog.addSearchTerm(searchTerms, localizedName);
          }
          if (isTurkish || furniData.defaultLocalizedName !== localizedName) {
            HabboCatalog.addSearchTerm(searchTerms, furniData.defaultLocalizedName);
          }
          HabboCatalog.addSearchTerm(searchTerms, productName);
          let alphaNumericName = isTurkish ? StringUtil.toAlphaNumericLow(localizedName, "tr") : "";
          this._searchEntries.push(new CatalogSearchEntry(furniData, searchTerms, productCode, alphaNumericName));
        }
      this._searchEntriesDirty = false;
    }
  }
  createSearchResultOffer(catalogSearchEntry) {
    let furniData = catalogSearchEntry.furniData;
    let offerId = HabboCatalog.NO_KNOWN_OFFER;
    let isRent = false;
    if (this._catalogType === CatalogType.BUILDER) {
      if (
        furniData.bcOfferId !== HabboCatalog.NO_KNOWN_OFFER &&
        this.currentCatalogNavigator?.getNodesByOfferId(furniData.bcOfferId, true) != null
      ) {
        offerId = furniData.bcOfferId;
      }
    } else {
      if (
        furniData.purchaseOfferId !== HabboCatalog.NO_KNOWN_OFFER &&
        this.currentCatalogNavigator?.getNodesByOfferId(furniData.purchaseOfferId, true) != null
      ) {
        offerId = furniData.purchaseOfferId;
      } else {
        if (
          furniData.rentOfferId !== HabboCatalog.NO_KNOWN_OFFER &&
          this.currentCatalogNavigator?.getNodesByOfferId(furniData.rentOfferId, true) != null
        ) {
          offerId = furniData.rentOfferId;
          isRent = true;
        }
      }
    }
    return offerId === HabboCatalog.NO_KNOWN_OFFER
      ? null
      : new FurnitureOffer(furniData, this, offerId, isRent, catalogSearchEntry.productCode);
  }
  addMatchingNodesForOffer(offerId, pageIds) {
    let nodesByOfferId = this.currentCatalogNavigator?.getNodesByOfferId(offerId, true) ?? null;
    if (nodesByOfferId != null) for (let node of nodesByOfferId) pageIds.set(node.pageId, true);
  }
  static matchesSearchEntry(searchEntry, normalizedText, alphaNumericText) {
    if (searchEntry._alphaNumericName.includes(alphaNumericText)) return true;
    for (let searchTerm of searchEntry.searchTerms) if (searchTerm.indexOf(normalizedText) >= 0) return true;
    return false;
  }
  static addSearchTerm(searchTerms, text) {
    let normalizedText = HabboCatalog.normalizeSearchText(text);
    if (normalizedText.length > 0 && !searchTerms.includes(normalizedText)) {
      searchTerms.push(normalizedText);
    }
  }
  static isExcludedFromFurnitureSearchResults(furnitureData) {
    return HabboCatalog.startsWith(furnitureData.className, "bc_");
  }
  static startsWith(text, prefix) {
    return text != null && text.indexOf(prefix) === 0;
  }
  static normalizeSearchText(text) {
    return text == null ? "" : text.toLocaleLowerCase();
  }
  static resolveSearchProductCode(furnitureData) {
    return HabboCatalog.SEARCH_PRODUCT_CODE_OVERRIDES[furnitureData.className] ?? furnitureData.className;
  }
  onCatalogIndex = __name((event) => {
    let catalogState = this.getCatalogState(event.catalogType);
    if (catalogState?.catalogNavigator == null || event.root == null) return;
    this._newAdditionsAvailable = event.newAdditionsAvailable;
    catalogState.catalogNavigator.buildCatalogIndex(event.root);
    if (event.catalogType === this._catalogType) {
      catalogState.catalogNavigator.showIndex();
    }
    let requestedPage = catalogState._requestedPage;
    switch (requestedPage.requestType) {
      case RequestedPage.REQUEST_TYPE_NONE:
        if (
          this._newAdditionsAvailable &&
          this._newItemsNotificationEnabled &&
          !this.newAdditionsPageOpenDisabled &&
          event.catalogType === CatalogType.NORMAL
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
  onCatalogPage = __name((event) => {
    let parser = event.getParser();
    if (parser == null) return;
    let catalogState = this.getCatalogState(parser.catalogType);
    if (catalogState?.catalogViewer == null) return;
    let pageLocalization = new PageLocalization(
      parser.localization?.images.concat() ?? [],
      parser.localization?.texts.concat() ?? [],
    );
    let offers = [];
    for (let offerData of parser.offers) {
      let offer = this.createOffer(offerData, parser.catalogType);
      if (offer != null) {
        offers.push(offer);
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
        offers,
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
  onCatalogPublished = __name((event) => {
    if (event.newFurniDataHash !== "") {
      this._sessionDataManager.newFurniDataHash = event.newFurniDataHash;
    }
    this._furniDataRefreshNeeded = true;
    let wasWindowVisible = this.mainWindowVisible();
    this.reset();
    if (wasWindowVisible)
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
  onCreditBalance = __name((event) => {
    let balance = event.getParser().balance;
    let balanceChanged = balance !== this._purse.credits;
    this._purse.credits = balance;
    this.updatePurse();
    if (!this._firstBalanceCredits && balanceChanged && this._soundManager != null) {
      this._soundManager.playSound(HabboSoundTypesEnum.SOUND_CREDIT_BALANCE);
    }
    this._firstBalanceCredits = false;
    this.events.dispatchEvent?.(new PurseEvent(PurseEvent.CREDIT_BALANCE, this._purse.credits, 0));
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }, "onCreditBalance");
  onActivityPoints = __name((event) => {
    this._purse.activityPoints = new Map(event.points);
    this.updatePurse();
    for (let [activityPointType, amount] of event.points)
      this.events.dispatchEvent?.(new PurseEvent(PurseEvent.ACTIVITY_POINT_BALANCE, amount, activityPointType));
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }, "onActivityPoints");
  onActivityPointNotification = __name((event) => {
    let map = new Map(this._purse.activityPoints);
    map.set(event.type, event.amount);
    this._purse.activityPoints = map;
    this.updatePurse();
    if (this._soundManager != null && event.type === ActivityPointTypeEnum.DUCKET) {
      this._soundManager.playSound(HabboSoundTypesEnum.SOUND_DUCKET_BALANCE);
    }
    this.events.dispatchEvent?.(new PurseEvent(PurseEvent.ACTIVITY_POINT_BALANCE, event.amount, event.type));
    this.events.dispatchEvent?.(new PurseUpdateEvent(PurseUpdateEvent.CATALOG_PURSE_UPDATE));
  }, "onActivityPointNotification");
  onSubscriptionInfo = __name((event) => {
    let parser = event.getParser();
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
  onEmeraldBalance = __name((event) => {
    this._purse.emeraldBalance = event.getParser().emeraldBalance;
  }, "onEmeraldBalance");
  onSilverBalance = __name((event) => {
    this._purse.silverBalance = event.getParser().silverBalance;
  }, "onSilverBalance");
  onGiftWrappingConfiguration = __name((event) => {
    this._giftWrappingConfiguration = new GiftWrappingConfiguration(event);
  }, "onGiftWrappingConfiguration");
  onGiftReceiverNotFound = __name((event) => {
    this._confirmationDialog?.receiverNotFound();
  }, "onGiftReceiverNotFound");
  onNotEnoughBalance = __name((event) => {
    let parser = event.getParser();
    if (parser.notEnoughCredits) {
      this.showNotEnoughCreditsAlert();
    } else {
      if (parser.notEnoughActivityPoints) {
        this.showNotEnoughActivityPointsAlert(parser.activityPointType);
      }
    }
    this._confirmationDialog?.notEnoughCredits();
  }, "onNotEnoughBalance");
  onPurchaseError = __name((event) => {
    let errorCode = event.getParser().errorCode;
    let description =
      errorCode > 0
        ? `\${catalog.alert.purchaseerror.description.${errorCode}}`
        : "${catalog.alert.purchaseerror.description}";
    this._windowManager?.alert("${catalog.alert.purchaseerror.title}", description, 0, this.alertDialogEventProcessor);
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
  }, "onPurchaseError");
  onPurchaseNotAllowed = __name((event) => {
    let description = "${catalog.alert.purchasenotallowed.unknown.description}";
    switch (event.getParser().errorCode) {
      case 1:
        description = "${catalog.alert.purchasenotallowed.hc.description}";
        break;
    }
    this._windowManager?.alert(
      "${catalog.alert.purchasenotallowed.title}",
      description,
      0,
      this.alertDialogEventProcessor,
    );
  }, "onPurchaseNotAllowed");
  onPurchaseOK = __name((event) => {
    let localizationId = event.getParser().offer?.localizationId ?? "";
    if (localizationId !== "") {
      this.events.dispatchEvent?.(new CatalogFurniPurchaseEvent(localizationId));
    }
    if (this._confirmationDialog != null) {
      if (!this._isPlacingFurni && !this._confirmationDialog.isGiftPurchase()) {
        let iconWrapper = this._confirmationDialog.getIconWrapper();
        if (iconWrapper?.bitmap != null) {
          let flashPoint = new FlashPoint();
          iconWrapper.getGlobalPosition(flashPoint);
          let toolbarIcon = HabboToolbarIconEnum.INVENTORY;
          if (this._confirmationDialog.productType === ProductTypeEnum.PRODUCT_TYPE_EFFECT) {
            toolbarIcon = HabboToolbarIconEnum.MEMENU;
          }
          this._toolbar?.createTransitionToIcon(toolbarIcon, iconWrapper.bitmap.clone(), flashPoint.x, flashPoint.y);
        }
      }
      this._confirmationDialog.ltdRaffleEnded();
      this._confirmationDialog.dispose();
    }
    this._confirmationDialog = null;
  }, "onPurchaseOK");
  onVoucherRedeemOk = __name((event) => {
    let description = "${catalog.alert.voucherredeem.ok.description}";
    if (event.productName !== "") {
      let localizationKey = "catalog.alert.voucherredeem.ok.description.furni";
      this._localization?.registerParameter(localizationKey, "productName", event.productName);
      this._localization?.registerParameter(localizationKey, "productDescription", event.productDescription);
      description = `\${${localizationKey}}`;
    }
    this._windowManager?.alert(
      "${catalog.alert.voucherredeem.ok.title}",
      description,
      0,
      this.alertDialogEventProcessor,
    );
  }, "onVoucherRedeemOk");
  onVoucherRedeemError = __name((event) => {
    let description = `\${catalog.alert.voucherredeem.error.description.${event.errorCode}}`;
    this._windowManager?.alert(
      "${catalog.alert.voucherredeem.error.title}",
      description,
      0,
      this.alertDialogEventProcessor,
    );
  }, "onVoucherRedeemError");
  onPublicMarketPlaceOffers = __name((event) => {
    this._marketPlace?.onOffers(event);
  }, "onPublicMarketPlaceOffers");
  onMarketPlaceOwnOffers = __name((event) => {
    this._marketPlace?.onOwnOffers(event);
  }, "onMarketPlaceOwnOffers");
  onMarketPlaceBuyResult = __name((event) => {
    this._marketPlace?.onBuyResult(event);
  }, "onMarketPlaceBuyResult");
  onMarketPlaceCancelResult = __name((event) => {
    this._marketPlace?.onCancelResult(event);
  }, "onMarketPlaceCancelResult");
  onMarketPlaceCancelAllResult = __name((event) => {
    this._marketPlace?.onCancelAllResult(event);
  }, "onMarketPlaceCancelAllResult");
  onMarketPlaceClearOwnHistoryResult = __name((event) => {
    this._marketPlace?.onClearOwnHistoryResult(event);
  }, "onMarketPlaceClearOwnHistoryResult");
  onMarketplaceConfiguration = __name((event) => {
    if (this._marketPlace != null) {
      this._marketPlace.averagePricePeriod = event.getParser().averagePricePeriod;
    }
  }, "onMarketplaceConfiguration");
  onNftMarketplaceItemStats = __name((event) => {
    let parser = event.getParser();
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
  onMarketplaceItemStats = __name((event) => {
    let parser = event.getParser();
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
  onMarketPlaceOffers = __name((event) => {
    this._clubBuyController?.onOffers(event.getParser());
  }, "onMarketPlaceOffers");
  onClubExtendOffer = __name((event) => {
    this._clubExtendController?.onOffer(event);
  }, "onClubExtendOffer");
  onClubGiftInfo = __name((event) => {
    let parser = event.getParser();
    let offers = [];
    for (let offerData of parser.offers) {
      let offer = this.createOffer(offerData);
      if (offer != null) {
        offers.push(offer);
      }
    }
    this._clubGiftController?.setInfo(parser.daysUntilNextGift, parser.giftsAvailable, offers, parser.giftData);
  }, "onClubGiftInfo");
  onGuildMemberships = __name((event) => {
    this._groupMembershipsController?.onGuildMembershipsMessageEvent(event);
  }, "onGuildMemberships");
  onBuildersClubSubscriptionStatus = __name((event) => {
    let parser = event.getParser();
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
  onBuildersClubFurniCount = __name((event) => {
    this._builderFurniCount = event.getParser().furniCount;
    this.dispatchBuilderSubscriptionUpdatedToCatalogPages();
    this.refreshBuilderStatus();
  }, "onBuildersClubFurniCount");
  onProductOffer = __name((event) => {
    let offerData = event.getParser().offerData;
    let product = offerData?.products?.[0] ?? null;
    if (offerData == null || product == null) return;
    if (product.uniqueLimitedItem) {
      this._catalogViewer?.currentPage?.updateLimitedItemsLeft(offerData.offerId, product.uniqueLimitedItemsLeft);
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
  onNftStorePurchase = __name((event) => {
    if (event.getParser().result === 1)
      this._windowManager?.alert("${catalog.alert.purchaseerror.title}", "${notification.nft.purchase.error}", 0, null);
    else {
      let productInfo = (this._confirmationDialog?.getNftImage() ?? null)?.productInfo ?? null;
      let productName =
        productInfo != null ? (this._collectiblesController?.getProductName(productInfo) ?? "unknown") : "unknown";
      let localizationWithParams =
        this._localization?.getLocalizationWithParams(
          "notifications.text.purchase.ok",
          "",
          "productName",
          productName,
        ) ?? `Purchased ${productName}`;
      this._notifications?.addItem(localizationWithParams, NotificationType.INFO, "icon_curator_stamp_large_png");
    }
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
  }, "onNftStorePurchase");
  onLtdRaffleEntered = __name((event) => {
    this._confirmationDialog?.ltdRaffleStarted();
  }, "onLtdRaffleEntered");
  onLtdRaffleResult = __name((event) => {
    this._confirmationDialog?.ltdRaffleEnded();
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
    let notificationKey = `notification.raffle.${event.getParser().hasWon ? "won" : "lost"}`;
    let localization = this._localization?.getLocalization(notificationKey, notificationKey) ?? notificationKey;
    this._notifications?.addItem(localization, NotificationType.LTD);
  }, "onLtdRaffleResult");
  onApproveNameResult = __name((event) => {
    if (this._catalogViewer == null) return;
    let parser = event.getParser();
    this._catalogViewer.dispatchWidgetEvent(
      new CatalogWidgetApproveNameResultEvent(parser.result, parser.nameValidationInfo),
    );
  }, "onApproveNameResult");
  onSellablePalettes = __name((event) => {
    let parser = event.getParser();
    this._sellablePetPalettes.remove(parser.productCode);
    let sellablePalettes = parser.sellablePalettes;
    if (sellablePalettes.length !== 0) {
      this._sellablePetPalettes.add(parser.productCode, sellablePalettes.slice());
      this._catalogViewer?.dispatchWidgetEvent(
        new CatalogWidgetSellablePetPalettesEvent(parser.productCode, sellablePalettes.slice()),
      );
    }
  }, "onSellablePalettes");
  onBundleDiscountRulesetMessageEvent = __name((event) => {
    this._bundleDiscountRuleset = event.getParser().bundleDiscountRuleset;
    this._utils.resolveBundleDiscountFlatPriceSteps();
  }, "onBundleDiscountRulesetMessageEvent");
  onLimitedEditionSoldOut = __name((event) => {
    this._windowManager?.alert(
      "${catalog.alert.limited_edition_sold_out.title}",
      "${catalog.alert.limited_edition_sold_out.message}",
      0,
      this.alertDialogEventProcessor,
    );
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
  }, "onLimitedEditionSoldOut");
  onRecyclerStatus = __name((event) => {
    let parser = event.getParser();
    if (!(parser == null || this._recycler == null)) {
      this._recycler.setSystemStatus(parser.recyclerStatus, parser.recyclerTimeoutSeconds);
    }
  }, "onRecyclerStatus");
  onRecyclerFinished = __name((event) => {
    let parser = event.getParser();
    if (!(parser == null || this._recycler == null)) {
      this._recycler.setFinished(parser.recyclerFinishedStatus, parser.prizeId);
    }
  }, "onRecyclerFinished");
  onRecyclerPrizes = __name((event) => {
    let parser = event.getParser();
    if (!(parser == null || this._recycler == null)) {
      this._recycler.storePrizeTable(parser.prizeLevels);
    }
  }, "onRecyclerPrizes");
  onSnowWarGameTokenOffer = __name((event) => {
    let parser = event.getParser();
    this._snowWarTokensOffer = null;
    this._snowWarTokensOffer2 = null;
    this._snowWarTokensOffer3 = null;
    for (let offerData of parser.offers) {
      let gameTokensOffer = new GameTokensOffer(
        offerData.offerId,
        offerData.localizationId,
        offerData.priceInCredits,
        offerData.priceInActivityPoints,
        offerData.activityPointType,
      );
      switch (offerData.localizationId) {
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
  onRoomSessionEvent = __name((event) => {
    switch (event.type) {
      case RoomSessionEvent.STARTED:
        this._currentRoomSession = event.session;
        this._privateRoomSessionActive = event.session.isPrivateRoom;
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
  onObjectPlaceOnUser = __name((event) => {
    if (!this._isPlacingFurni || event.type !== RoomEngineObjectEvent.PLACED_ON_USER) return;
    let name =
      (this._roomSessionManager?.getSession(event.roomId) ?? null)?.userDataManager.getUserDataByIndex(event.objectId)
        ?.name ?? null;
    this._offerPlacingCallbackReceiver?.onDragAndDropDone(true, name);
    this.resetObjectMover(false);
  }, "onObjectPlaceOnUser");
  onObjectPlacedInRoom = __name((event) => {
    if (
      !this._isPlacingFurni ||
      event.type !== RoomEngineObjectEvent.PLACED ||
      event.placementSource !== RoomObjectPlacementSource.CATALOG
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
    let placedSuccessfully = event.placedInRoom;
    if (event.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM)
      switch (offerInFurniPlacing.product?.furnitureData?.className ?? "") {
        case "floor":
        case "wallpaper":
        case "landscape":
          placedSuccessfully = event.placedOnFloor || event.placedOnWall;
          break;
        default:
          placedSuccessfully = event.placedInRoom;
          break;
      }
    if (!placedSuccessfully) {
      this.resetObjectMover();
      return;
    }
    this._placedObjectPurchaseData = new PlacedObjectPurchaseData(
      event.roomId,
      event.objectId,
      event.category,
      event.wallLocation,
      event.x,
      event.y,
      event.direction,
      offerInFurniPlacing,
    );
    offerPlacingCallbackReceiver?.onDragAndDropDone(true, null);
    if (this._catalogType === CatalogType.NORMAL && product != null) {
      switch (event.category) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          this._roomEngine?.addObjectFurniture(
            event.roomId,
            event.objectId,
            product.productClassId,
            new Vector3d(event.x, event.y, event.z),
            new Vector3d(event.direction, 0, 0),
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
                event.roomId,
                event.objectId,
                product.productClassId,
                new Vector3d(event.x, event.y, event.z),
                new Vector3d(event.direction * 45, 0, 0),
                0,
                event.instanceData ?? "",
                0,
              );
              break;
          }
          break;
      }
      this._roomEngine
        ?.getRoomObject(event.roomId, event.objectId, event.category)
        ?.getModelController()
        .setNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER, 0.5);
    }
    if (this._catalogType === CatalogType.BUILDER) {
      let pageId = offerInFurniPlacing.page?.pageId ?? -1;
      switch (
        (pageId === CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH &&
          (pageId =
            (this.currentCatalogNavigator?.getNodesByOfferId(offerInFurniPlacing.offerId, true) ?? null)?.[0]?.pageId ??
            pageId),
        event.category)
      ) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          this.send(
            new BuildersClubPlaceRoomItemMessageComposer(
              pageId,
              offerInFurniPlacing.offerId,
              offerInFurniPlacing.product?.extraParam ?? "",
              event.x,
              event.y,
              event.direction,
            ),
          );
          break;
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          this.send(
            new BuildersClubPlaceWallItemMessageComposer(
              pageId,
              offerInFurniPlacing.offerId,
              offerInFurniPlacing.product?.extraParam ?? "",
              event.wallLocation,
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
  onHabboToolbarEvent = __name((event) => {
    if (event.type === HabboToolbarEvent.TOOLBAR_CLICK)
      switch (event.iconId) {
        case HabboToolbarIconEnum.CATALOGUE:
          this.toggleCatalog(CatalogType.NORMAL);
          break;
        case HabboToolbarIconEnum.BUILDER:
          this.toggleCatalog(CatalogType.BUILDER);
          break;
      }
  }, "onHabboToolbarEvent");
  getBuilderFurniPlaceableStatus(roomSession) {
    if (
      !roomSession.isRoomOwner &&
      roomSession.isGuildRoom &&
      !this.getBoolean("builders.club.furniture.placement.group.room.enabled")
    )
      return BuilderFurniPlaceableStatus.GUILD_ROOM;
    if (roomSession.roomControllerLevel < RoomControllerLevelEnum.GUILD_ADMIN)
      return BuilderFurniPlaceableStatus.NOT_ROOM_OWNER_OR_GROUP_ADMIN;
    if (this.builderSecondsLeft <= 0 && this._roomEngine != null) {
      let roomObjectCount = this._roomEngine.getRoomObjectCount(
        roomSession.roomId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      );
      for (let i = 0; i < roomObjectCount; i++) {
        let roomObjectWithIndex = this._roomEngine.getRoomObjectWithIndex(
          roomSession.roomId,
          i,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        );
        let userData =
          roomObjectWithIndex != null
            ? roomSession.userDataManager.getUserDataByIndex(roomObjectWithIndex.getId())
            : null;
        if (
          userData != null &&
          userData.type === RoomObjectTypeEnum.OBJECT_TYPE_USER &&
          userData.roomObjectId !== roomSession.ownUserRoomId &&
          !userData.isModerator
        )
          return BuilderFurniPlaceableStatus.VISITORS_IN_ROOM;
      }
    }
    return BuilderFurniPlaceableStatus.OKAY;
  }
  dispatchRoomChangedToCatalogPages() {
    for (let catalogState of this._catalogStates?.values() ?? []) this.dispatchRoomChangedToCatalogPage(catalogState);
  }
  dispatchRoomChangedToCatalogPage(catalogWindowState) {
    catalogWindowState?.catalogViewer?.currentPage?.dispatchWidgetEvent(
      new CatalogWidgetEvent(CatalogWidgetEventEnum.ROOM_CHANGED),
    );
  }
  dispatchBuilderSubscriptionUpdatedToCatalogPages() {
    for (let catalogState of this._catalogStates?.values() ?? [])
      catalogState.catalogViewer?.currentPage?.dispatchWidgetEvent(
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
    let statusKey = `builder.header.status.${this._isBuilderMember ? "member" : this._isBuilderInGrace ? "grace" : "trial"}`;
    let localization = this._localization.getLocalization(statusKey);
    this._localization.registerParameter("builder.header.title", "bcstatus", localization);
    let durationText = this._isBuilderMember
      ? FriendlyTime.getFriendlyTime(this._localization, builderSecondsLeft)
      : this._isBuilderInGrace
        ? FriendlyTime.getFriendlyTime(this._localization, builderSecondsLeftWithGrace)
        : localization;
    this._localization.registerParameter(
      "builder.header.status.membership",
      "duration",
      `<font color="#ff8d00"><b>${durationText}</b></font>`,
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
    for (let catalogState of this._catalogStates?.values() ?? [])
      if (catalogState.catalogType != null) {
        this.refreshCatalogWindowChrome(catalogState.catalogType, catalogState.mainContainer);
      }
  }
  alertDialogEventProcessor = __name((...args) => {
    args[0].dispose();
    this.resetPlacedOfferData();
  }, "alertDialogEventProcessor");
  noCreditsConfirmDialogEventProcessor = __name((...args) => {
    args[0].dispose();
    this.resetPlacedOfferData();
    if (args[1].type === WindowEvent.WINDOW_EVENT_OK) {
      HabboWebTools.openWebPageAndMinimizeClient(this.getProperty("web.shop.relativeUrl"));
    }
  }, "noCreditsConfirmDialogEventProcessor");
  noDucketsConfirmDialogEventProcessor = __name((...args) => {
    args[0].dispose();
    this.resetPlacedOfferData();
    if (args[1].type === WindowEvent.WINDOW_EVENT_OK) {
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
  onExternalLink = __name((...args) => {
    args[0].dispose();
  }, "onExternalLink");
  resetObjectMover(showCatalogWindow = true) {
    if (showCatalogWindow && this._isPlacingFurni) {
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
