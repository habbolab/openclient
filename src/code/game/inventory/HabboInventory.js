var HabboInventory = class extends Component {
  static {
    __name(this, "HabboInventory");
  }
  _inventories = null;
  _currentRoomSession = null;
  _initedInventoryCategories = [];
  _purse = new InventoryPurse();
  _isInitialized = false;
  _badgesInitRequested = false;
  _currentCategoryId = "";
  _figureSetIds = [];
  _boundFurnitureNames = [];
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._friendList ??= null;
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (localization) => {
          this._localization = localization;
        },
        true,
        [
          {
            type: HabboLocalizationEventType.LANGUAGE_CHANGED,
            callback: __name(() => this.furniModel?.refreshLocalizedTexts(), "callback"),
          },
        ],
      ),
      new ComponentDependency(new IIDRoomEngine(), (roomEngine) => {
        this._roomEngine = roomEngine;
      }),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (sessionDataManager) => {
          this._sessionDataManager = sessionDataManager;
        },
        true,
        [
          {
            type: SessionDataEvent.FURNITURE_NAMES_CHANGED,
            callback: __name(() => this.furniModel?.updateView(), "callback"),
          },
          {
            type: SessionDataEvent.POSTER_LOCALIZATIONS_LOADED,
            callback: __name(() => this.furniModel?.updatePosterItems(), "callback"),
          },
        ],
      ),
      new ComponentDependency(new IIDHabboCatalog(), (catalog) => {
        this._catalog = catalog;
      }),
      new ComponentDependency(new IIDAvatarRenderManager(), (avatarRenderer) => {
        this._avatarRenderer = avatarRenderer;
      }),
      new ComponentDependency(
        new IIDHabboNotifications(),
        (notifications) => {
          this._notifications = notifications;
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
      new ComponentDependency(new IIDHabboRoomSessionManager(), null, false, [
        {
          type: RoomSessionEvent.STARTED,
          callback: __name((event) => this.roomSessionEventHandler(event), "callback"),
        },
        { type: RoomSessionEvent.ENDED, callback: __name((event) => this.roomSessionEventHandler(event), "callback") },
        {
          type: RoomSessionPropertyUpdateEvent.ALLOW_PETS,
          callback: __name((event) => this.roomSessionEventHandler(event), "callback"),
        },
      ]),
      new ComponentDependency(new IIDHabboToolbar(), null, false, [
        {
          type: HabboToolbarEvent.TOOLBAR_CLICK,
          callback: __name((event) => this.habboToolbarEventHandler(event), "callback"),
        },
      ]),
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
    this._incomingMessages = new InventoryIncomingMessages(this);
    this.context.addLinkEventTracker(this);
    this._unseenItemTracker = new UnseenItemTracker(this._communication, this.events, this);
    if (this._windowManager != null) {
      this._view = new InventoryMainView(this, this._windowManager, this.assets);
    }
    this._communication?.connection.send(new GetCreditsInfoComposer());
    this._communication?.connection.send(new GetNftCreditsMessageComposer());
    this._communication?.connection.send(new GetSilverMessageComposer());
    this._communication?.connection.send(new ScrGetUserInfoMessageComposer("habbo_club"));
    this._communication?.connection.send(new GetBadgePointLimitsComposer());
  }
  dispose() {
    if (!this.disposed) {
      this.context.removeLinkEventTracker(this);
      for (let inventory of this._inventories?.getValues() ?? []) inventory?.dispose?.();
      this._inventories?.dispose();
      this._inventories = null;
      this._view?.dispose();
      this._view = null;
      this._unseenItemTracker?.dispose();
      this._unseenItemTracker = null;
      this._incomingMessages?.dispose();
      this._incomingMessages = null;
      this._currentRoomSession = null;
      this._friendList = null;
      this._catalog = null;
      this._avatarRenderer = null;
      this._notifications = null;
      this._sessionDataManager = null;
      this._windowManager = null;
      this._roomEngine = null;
      this._soundManager = null;
      this._communication = null;
      this._localization = null;
      super.dispose();
    }
  }
  get communication() {
    return this._communication;
  }
  get isVisible() {
    return this._view?.isVisible ?? false;
  }
  get isMainViewActive() {
    return this._view?.isActive ?? false;
  }
  get isInitialized() {
    return this._isInitialized;
  }
  get unseenItemTracker() {
    return this._unseenItemTracker;
  }
  get view() {
    return this._view;
  }
  get badgesModel() {
    return this.getModel(InventoryCategory.BADGES);
  }
  get effectsModel() {
    return this.getModel(InventoryCategory.EFFECTS);
  }
  get petsModel() {
    return this.getModel(InventoryCategory.PETS);
  }
  get botsModel() {
    return this.getModel(InventoryCategory.BOTS);
  }
  get collectiblesModel() {
    return this.getModel(InventoryCategory.COLLECTIBLES);
  }
  get furniModel() {
    return this.getModel(InventoryCategory.FURNITURE);
  }
  get recyclerModel() {
    return this.getModel(InventorySubCategory.RECYCLER);
  }
  get marketplaceModel() {
    return this.getModel(InventoryCategory.MARKETPLACE);
  }
  get tradingModel() {
    return this.getModel(InventorySubCategory.TRADING);
  }
  get wiredTradingModel() {
    return this.getModel(InventorySubCategory.WIRED_TRADING);
  }
  get sessionData() {
    return this._sessionDataManager;
  }
  get roomSession() {
    return this._currentRoomSession;
  }
  get friendList() {
    return this._friendList;
  }
  get windowManager() {
    return this._windowManager;
  }
  get localization() {
    return this._localization;
  }
  get clubDays() {
    return this._purse.clubDays;
  }
  get clubPeriods() {
    return this._purse.clubPeriods;
  }
  get clubPastPeriods() {
    return this._purse.clubPastPeriods;
  }
  get clubHasEverBeenMember() {
    return this._purse.clubHasEverBeenMember;
  }
  get clubIsExpiring() {
    return this._purse.clubIsExpiring;
  }
  get citizenshipVipIsExpiring() {
    return this._purse.citizenshipVipIsExpiring;
  }
  get clubMinutesUntilExpiration() {
    return this._purse.minutesUntilExpiration;
  }
  get hasRoomSession() {
    return this._currentRoomSession != null;
  }
  get tradingActive() {
    return this.activeTradingModel != null;
  }
  get catalog() {
    return {
      openCatalog: __name(() => {
        this._catalog?.openCatalogPage("");
      }, "openCatalog"),
      getRecycler: __name(() => this._catalog?.getRecycler() ?? null, "getRecycler"),
    };
  }
  get habboCatalog() {
    return this._catalog;
  }
  get currentCategoryId() {
    return this._currentCategoryId;
  }
  get avatarRenderer() {
    return this._avatarRenderer;
  }
  get notifications() {
    return this._notifications;
  }
  get mergeRentFurni() {
    return true;
  }
  get web3tradeEnabled() {
    return this.getBoolean("web3trade.enabled");
  }
  get furniByRoomEnabled() {
    return this.getBoolean("enable_furni_by_room_fetching");
  }
  get botsMax() {
    return this.getInteger("inventory.bots.max", 150);
  }
  get linkPattern() {
    return "inventory/";
  }
  get activeTradingModel() {
    return this.tradingModel != null && this.tradingModel.running
      ? this.tradingModel
      : this.wiredTradingModel != null && this.wiredTradingModel.running
        ? this.wiredTradingModel
        : null;
  }
  get clubLevel() {
    return this.clubDays === 0 && this.clubPeriods === 0
      ? HabboClubLevelEnum.NO_CLUB
      : this._purse.isVIP
        ? HabboClubLevelEnum.VIP
        : HabboClubLevelEnum.CLUB;
  }
  getProperty(key, defaultValue) {
    if (typeof defaultValue == "string") {
      let property = super.getProperty(key);
      return property.length > 0 ? property : defaultValue;
    }
    return super.getProperty(key, defaultValue ?? null);
  }
  getModel(categoryId) {
    if (!this._isInitialized) {
      this.init();
    }
    return this._inventories?.getValue(this.resolveInventoryCategory(categoryId)) ?? null;
  }
  getCategoryWindowContainer(categoryId) {
    return this._inventories?.getValue(this.resolveInventoryCategory(categoryId))?.getWindowContainer?.() ?? null;
  }
  getCategorySubWindowContainer(categoryId) {
    return this.getCategoryWindowContainer(categoryId);
  }
  getActivatedAvatarEffects() {
    return this.effectsModel?.getEffects(InventoryEffectsModel.FILTER_INCLUDE_ACTIVE) ?? [];
  }
  getAvatarEffects() {
    return this.effectsModel?.getEffects() ?? [];
  }
  setEffectSelected(effectType) {
    this.effectsModel?.useEffect(effectType);
    this.notifyChangedEffects();
  }
  setEffectDeselected(effectType) {
    this.effectsModel?.stopUsingEffect(effectType, true);
    this.notifyChangedEffects();
  }
  deselectAllEffects(resetLastActivated = false) {
    this.effectsModel?.stopUsingAllEffects(true, true, resetLastActivated);
    this.notifyChangedEffects();
  }
  getAvatarEffect(effectType) {
    return this.effectsModel?.getEffectInterface(effectType) ?? null;
  }
  getLastActivatedEffect() {
    return this.effectsModel?.lastActivatedEffect ?? -1;
  }
  closeView() {
    this._view?.hideInventory();
  }
  showView() {
    this._view?.showInventory();
  }
  get isMainViewInitialized() {
    return this._view?.mainContainer != null;
  }
  initializeFurniturePage() {
    if (this._view != null) {
      this.toggleInventoryPage(InventoryCategory.FURNITURE);
      this._view.hideInventory();
    }
  }
  toggleInventoryPage(currentCategoryId, itemId = null, forceCategorySwitch = false) {
    this._currentCategoryId = currentCategoryId;
    if (this._view?.toggleCategoryView(currentCategoryId, false, forceCategorySwitch) ?? false) {
      this.inventoryViewOpened(currentCategoryId);
      if (itemId != null) {
        this._inventories?.getValue(this._currentCategoryId)?.selectItemById?.(itemId);
      }
    } else {
      this.events.dispatchEvent?.(new FlashEvent(HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_CLOSED));
    }
  }
  toggleInventorySubPage(subCategoryId) {
    switch (subCategoryId) {
      case InventorySubCategory.TRADING:
      case InventorySubCategory.WIRED_TRADING:
        this._view?.toggleCategoryView(InventoryCategory.FURNITURE, false);
        break;
    }
    this._view?.toggleSubCategoryView(subCategoryId, false);
    for (let inventory of this._inventories?.getValues() ?? []) inventory?.subCategorySwitch?.(subCategoryId);
  }
  updateSubView() {
    this._view?.updateSubCategoryView();
  }
  closingInventoryView() {
    for (let inventory of this._inventories?.getValues() ?? []) inventory?.closingInventoryView?.();
    this.events.dispatchEvent?.(new FlashEvent(HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_CLOSED));
  }
  preparingInventoryView() {
    if (!this._isInitialized) {
      this.init();
    }
  }
  inventoryViewOpened(categoryId) {
    for (let inventory of this._inventories?.getValues() ?? []) inventory?.categorySwitch?.(categoryId);
  }
  setupTrading(userId, userName) {
    if (!this._isInitialized) {
      this.init();
    }
    this.tradingModel?.requestOpenTrading(userId);
  }
  setupRecycler(start) {
    if (this.recyclerModel != null) {
      if (start) {
        this.recyclerModel.startRecycler();
      } else {
        this.recyclerModel.stopRecycler();
      }
    }
  }
  requestSelectedFurniToRecycler() {
    return this.recyclerModel?.lockSelectedFurni() ?? 0;
  }
  recycleSelectedFurni() {
    let recycler = this._catalog?.getRecycler() ?? null;
    let furnitureItem = this.furniModel?.getSelectedItem()?.peek() ?? null;
    if (recycler == null || furnitureItem == null) return;
    let objectCategory = furnitureItem.isWallItem
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    recycler.placeObjectAtSlot(
      -1,
      furnitureItem.id,
      objectCategory,
      furnitureItem.type,
      String(furnitureItem.extra),
      true,
    );
  }
  returnInventoryFurniFromRecycler(furniId) {
    return this.recyclerModel?.releaseFurni(furniId) ?? false;
  }
  canUserOfferToTrade() {
    return this.wiredTradingModel?.running ? true : (this.tradingModel?.ownUserCanTrade ?? false);
  }
  setInventoryCategoryInit(categoryId, init = true) {
    if (init) {
      let category = this.resolveInventoryCategory(categoryId);
      if (!this._initedInventoryCategories.includes(category)) {
        this._initedInventoryCategories.push(category);
        return true;
      }
    } else {
      let category = this.resolveInventoryCategory(categoryId);
      let index = this._initedInventoryCategories.indexOf(category);
      if (index >= 0) {
        this._initedInventoryCategories.splice(index, 1);
      }
      if (this._view?.isVisible ?? false) {
        this.requestInventoryCategoryInit(category);
      }
    }
    return false;
  }
  isInventoryCategoryInit(categoryId) {
    return this._initedInventoryCategories.includes(this.resolveInventoryCategory(categoryId));
  }
  checkCategoryInitilization(categoryId) {
    return this.isInventoryCategoryInit(categoryId) ? true : (this.requestInventoryCategoryInit(categoryId), false);
  }
  requestInventoryCategoryInit(categoryId) {
    this._inventories?.getValue(this.resolveInventoryCategory(categoryId))?.requestInitialization?.();
  }
  updateView(categoryId) {
    this._inventories?.getValue(this.resolveInventoryCategory(categoryId))?.updateView?.();
  }
  notifyChangedEffects() {
    this.events.dispatchEvent?.(new HabboInventoryEffectsEvent(HabboInventoryEffectsEvent.EFFECTS_CHANGED));
  }
  requestSelectedFurniToMover(furnitureItem) {
    let objectCategory = furnitureItem.isWallItem
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    return furnitureItem.category === FurniCategory.POSTER
      ? (this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          furnitureItem.id,
          objectCategory,
          furnitureItem.type,
          furnitureItem.stuffData.getLegacyString(),
        ) ?? false)
      : (this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          furnitureItem.id,
          objectCategory,
          furnitureItem.type,
          String(furnitureItem.extra),
          furnitureItem.stuffData,
        ) ?? false);
  }
  getFloorItemById(itemId) {
    for (let groupItem of this.furniModel?.furniData ?? []) {
      let item = groupItem.getItem(itemId);
      if (item != null && !item.isWallItem) return item;
    }
    return null;
  }
  getWallItemById(itemId) {
    for (let groupItem of this.furniModel?.furniData ?? []) {
      let item = groupItem.getItem(itemId);
      if (item != null && item.isWallItem) return item;
    }
    return null;
  }
  getNonRentedInventoryIds(categoryId, typeId, isWallItem) {
    return (this.furniModel?.getGroupItemByItemTypeId(typeId, isWallItem) ?? null)?.getNonRentedFurnitureIds() ?? null;
  }
  placePetToRoom(petId, fromDrag = false) {
    return this.petsModel?.placePetToRoom(petId, fromDrag) ?? false;
  }
  updateUnseenItemCounts() {
    this._view?.updateUnseenFurniCount(this._unseenItemTracker?.getCount(UnseenItemCategoryEnum.OWNED_FURNI) ?? 0);
    this._view?.updateUnseenRentedFurniCount(
      this._unseenItemTracker?.getCount(UnseenItemCategoryEnum.RENTED_FURNI) ?? 0,
    );
    this._view?.updateUnseenPetsCount(this._unseenItemTracker?.getCount(UnseenItemCategoryEnum.PET) ?? 0);
    this._view?.updateUnseenBadgeCount(this._unseenItemTracker?.getCount(UnseenItemCategoryEnum.BADGE) ?? 0);
    this._view?.updateUnseenBotCount(this._unseenItemTracker?.getCount(UnseenItemCategoryEnum.BOT) ?? 0);
    this._view?.updateUnseenCollectiblesCount(
      this._unseenItemTracker?.getCount(UnseenItemCategoryEnum.COLLECTIBLES) ?? 0,
    );
  }
  removeUnseenFurniCounter(itemId) {
    let removed = this.furniModel?.removeUnseenFurniCounter(itemId) ?? false;
    if (removed) {
      this.updateUnseenItemCounts();
    }
    return removed;
  }
  removeUnseenPetCounter(itemId) {
    let removed = this.petsModel?.removeUnseenFurniCounter(itemId) ?? false;
    if (removed) {
      this.updateUnseenItemCounts();
    }
    return removed;
  }
  getFurnitureData(typeId, productType) {
    return this._sessionDataManager == null
      ? null
      : productType === ProductTypeEnum.PRODUCT_TYPE_STUFF
        ? this._sessionDataManager.getFloorItemData(typeId)
        : productType === ProductTypeEnum.PRODUCT_TYPE_ITEM
          ? this._sessionDataManager.getWallItemData(typeId)
          : null;
  }
  getFurnitureDataByName(furnitureName, productType, unused = 0) {
    return this._sessionDataManager == null
      ? null
      : productType === ProductTypeEnum.PRODUCT_TYPE_STUFF
        ? this._sessionDataManager.getFloorItemDataByName(furnitureName)
        : productType === ProductTypeEnum.PRODUCT_TYPE_ITEM
          ? this._sessionDataManager.getWallItemDataByName(furnitureName)
          : null;
  }
  getItemImage(furnitureItem) {
    return furnitureItem.isWallItem
      ? this._roomEngine?.getWallItemImage(
          furnitureItem.type,
          new Vector3d(180, 0, 0),
          64,
          null,
          0,
          furnitureItem.stuffData.getLegacyString(),
        )?.data
      : this._roomEngine?.getFurnitureImage(
          furnitureItem.type,
          new Vector3d(180, 0, 0),
          64,
          null,
          0,
          String(furnitureItem.extra),
          -1,
          -1,
          furnitureItem.stuffData,
        )?.data;
  }
  onTradeActiveChanged(event = false) {
    this._view?.disableNonTradingTabs(this.tradingActive);
    if (this.web3tradeEnabled) {
      this._view?.showCollectiblesTab(this.tradingActive);
      if (event) {
        this.collectiblesModel?.onTradeComplete();
      }
    }
  }
  onWiredTradeActiveChanged() {
    this._view?.disableNonTradingTabs(this.tradingActive);
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2))
      switch (parts[1]) {
        case "open":
          if (parts.length === 2) {
            this.toggleInventoryPage(InventoryCategory.FURNITURE);
          } else {
            if (parts.length === 3) {
              this.toggleInventoryPage(parts[2] ?? InventoryCategory.FURNITURE);
            } else {
              if (parts.length === 4) {
                this.toggleInventoryPage(parts[2] ?? InventoryCategory.FURNITURE, parts[3] ?? null);
              }
            }
          }
          break;
      }
  }
  getAllMyBadgeIds(excludedBadgeIds) {
    let badgesModel = this.badgesModel;
    let badgeIds = [];
    if (badgesModel == null) return badgeIds;
    // patch 042-catalog-badges-full-list
    if (!this.isInventoryCategoryInit(InventoryCategory.BADGES) && !this._badgesInitRequested) {
      badgesModel.requestInitialization();
      this._badgesInitRequested = true;
      // end patch 042-catalog-badges-full-list
    }
    for (let badge of badgesModel.getBadges())
      if (excludedBadgeIds == null || !excludedBadgeIds.includes(badge.badgeId)) {
        badgeIds.push(badge.badgeId);
      }
    return badgeIds;
  }
  hasFigureSetIdInInventory(figureSetId) {
    return this._figureSetIds.includes(figureSetId);
  }
  hasBoundFigureSetFurniture(boundFurnitureName) {
    return this._boundFurnitureNames.includes(boundFurnitureName);
  }
  updatePurchasedFigureSetIds(figureSetIds, boundFurnitureNames) {
    this._figureSetIds = [...figureSetIds];
    this._boundFurnitureNames = [...boundFurnitureNames];
  }
  setClubStatus(
    clubPeriods,
    clubDays,
    clubHasEverBeenMember,
    isVIP,
    clubIsExpiring,
    citizenshipVipIsExpiring,
    minutesUntilExpiration,
    minutesSinceLastModified,
  ) {
    this._purse.clubPeriods = clubPeriods;
    this._purse.clubDays = clubDays;
    this._purse.clubHasEverBeenMember = clubHasEverBeenMember;
    this._purse.isVIP = isVIP;
    this._purse.clubIsExpiring = clubIsExpiring;
    this._purse.citizenshipVipIsExpiring = citizenshipVipIsExpiring;
    this._purse.minutesUntilExpiration = minutesUntilExpiration;
    this._purse.minutesSinceLastModified = minutesSinceLastModified;
    this.events.dispatchEvent?.(new HabboInventoryHabboClubEvent(HabboInventoryHabboClubEvent.HABBO_CLUB_CHANGED));
  }
  habboToolbarEventHandler = __name((event) => {
    this._view?.onHabboToolbarEvent(event);
  }, "habboToolbarEventHandler");
  roomSessionEventHandler = __name((event) => {
    switch (event.type) {
      case RoomSessionEvent.STARTED:
        this._currentRoomSession = event.session;
        if (this._isInitialized) {
          this.petsModel?.updatePetsAllowed();
        }
        break;
      case RoomSessionEvent.ENDED:
        this._currentRoomSession = null;
        if (this._isInitialized) {
          this.deselectAllEffects();
        }
        break;
      case RoomSessionPropertyUpdateEvent.ALLOW_PETS:
        if (this._isInitialized) {
          this.petsModel?.updatePetsAllowed();
        }
        break;
    }
  }, "roomSessionEventHandler");
  init() {
    if (!(
      !this.allRequiredDependenciesInjected ||
      this._inventories != null ||
      this._windowManager == null ||
      this._communication == null
    )) {
      this._inventories = new HabboMap();
      this._inventories.add(
        InventoryCategory.MARKETPLACE,
        new MarketplaceModel(
          this,
          this._windowManager,
          this._communication,
          this.assets,
          this._roomEngine,
          this._localization,
        ),
      );
      this._inventories.add(
        InventorySubCategory.TRADING,
        new TradingModel(
          this,
          this._windowManager,
          this._communication,
          this.assets,
          this._roomEngine,
          this._localization,
          this._soundManager,
          this._notifications,
        ),
      );
      this._inventories.add(
        InventorySubCategory.WIRED_TRADING,
        new WiredTradingModel(
          this,
          this._windowManager,
          this._communication,
          this.assets,
          this._roomEngine,
          this._localization,
          this._soundManager,
          this._notifications,
        ),
      );
      this._inventories.add(
        InventoryCategory.FURNITURE,
        new FurniModel(
          this.createFurniModelDeps(),
          this._windowManager,
          this._communication,
          this.assets,
          this._roomEngine,
          this._catalog,
          this._soundManager,
          this._localization,
        ),
      );
      this._inventories.add(InventoryCategory.FURNI_BY_ROOM, new FurniByRoomModel(this, this._communication));
      this._inventories.add(
        InventoryCategory.BADGES,
        new BadgesModel(this, this._windowManager, this._communication, this.assets),
      );
      this._inventories.add(
        InventoryCategory.EFFECTS,
        new InventoryEffectsModel(this, this._windowManager, this._communication, this.assets, this._localization),
      );
      this._inventories.add(
        InventoryCategory.PETS,
        new PetsModel(
          this.createPetsModelDeps(),
          this._windowManager,
          this._communication,
          this.assets,
          this._roomEngine,
        ),
      );
      this._inventories.add(
        InventoryCategory.BOTS,
        new BotsModel(
          this.createBotsModelDeps(),
          this._windowManager,
          this._communication,
          this.assets,
          this._roomEngine,
          this._avatarRenderer,
        ),
      );
      this._inventories.add(
        InventoryCategory.COLLECTIBLES,
        new CollectiblesModel(
          this.createCollectiblesModelDeps(),
          this._communication,
          this.assets,
          this._roomEngine,
          this._catalog,
          this._windowManager,
        ),
      );
      this._inventories.add(
        InventorySubCategory.RECYCLER,
        new RecyclerModel(
          this,
          this._windowManager,
          this._communication,
          this.assets,
          this._roomEngine,
          this._localization,
        ),
      );
      this._isInitialized = true;
    }
  }
  createPetsModelDeps() {
    let inventory = this;
    return {
      get events() {
        return inventory.events;
      },
      get isVisible() {
        return inventory.isVisible;
      },
      get view() {
        return inventory.view;
      },
      get currentCategoryId() {
        return inventory.currentCategoryId;
      },
      get roomSession() {
        return inventory.roomSession;
      },
      get unseenItemTracker() {
        return inventory.unseenItemTracker;
      },
      get localization() {
        return inventory.localization;
      },
      closeView: __name(() => inventory.closeView(), "closeView"),
      showView: __name(() => inventory.showView(), "showView"),
      goToRoom: __name((roomId) => inventory.context.createLinkEvent(`navigator/goto/${roomId}`), "goToRoom"),
      updateUnseenItemCounts: __name(() => inventory.updateUnseenItemCounts(), "updateUnseenItemCounts"),
      setInventoryCategoryInit: __name((categoryId, init = true) => {
        inventory.setInventoryCategoryInit(categoryId, init);
      }, "setInventoryCategoryInit"),
    };
  }
  createBotsModelDeps() {
    let inventory = this;
    return {
      get events() {
        return inventory.events;
      },
      get isVisible() {
        return inventory.isVisible;
      },
      get view() {
        return inventory.view;
      },
      get currentCategoryId() {
        return inventory.currentCategoryId;
      },
      get roomSession() {
        return inventory.roomSession;
      },
      get unseenItemTracker() {
        return inventory.unseenItemTracker;
      },
      closeView: __name(() => inventory.closeView(), "closeView"),
      showView: __name(() => inventory.showView(), "showView"),
      updateUnseenItemCounts: __name(() => inventory.updateUnseenItemCounts(), "updateUnseenItemCounts"),
    };
  }
  createCollectiblesModelDeps() {
    let inventory = this;
    return {
      get events() {
        return inventory.events;
      },
      get isVisible() {
        return inventory.isVisible;
      },
      get view() {
        return inventory.view;
      },
      get assets() {
        return inventory.assets;
      },
      get windowManager() {
        return inventory.windowManager;
      },
      get catalog() {
        return inventory.habboCatalog;
      },
      get localization() {
        return inventory.localization;
      },
      get currentCategoryId() {
        return inventory.currentCategoryId;
      },
      get unseenItemTracker() {
        return inventory.unseenItemTracker;
      },
      get tradingModel() {
        return inventory._inventories?.getValue(InventorySubCategory.TRADING);
      },
      checkCategoryInitilization: __name(
        (categoryId) => inventory.checkCategoryInitilization(categoryId),
        "checkCategoryInitilization",
      ),
      setInventoryCategoryInit: __name((categoryId, init = true) => {
        inventory.setInventoryCategoryInit(categoryId, init);
      }, "setInventoryCategoryInit"),
      updateUnseenItemCounts: __name(() => inventory.updateUnseenItemCounts(), "updateUnseenItemCounts"),
    };
  }
  createFurniModelDeps() {
    let inventory = this;
    return {
      get events() {
        return inventory.events;
      },
      get isVisible() {
        return inventory.isVisible;
      },
      get view() {
        return inventory.view;
      },
      get currentCategoryId() {
        return inventory.currentCategoryId;
      },
      get roomSession() {
        return inventory.roomSession;
      },
      get unseenItemTracker() {
        return inventory.unseenItemTracker;
      },
      get localization() {
        return inventory.localization;
      },
      get sessionData() {
        return inventory.sessionData;
      },
      get mergeRentFurni() {
        return inventory.mergeRentFurni;
      },
      get web3tradeEnabled() {
        return inventory.web3tradeEnabled;
      },
      get marketplaceModel() {
        return inventory.marketplaceModel;
      },
      get recyclerModel() {
        return inventory.recyclerModel;
      },
      get activeTradingModel() {
        return inventory.activeTradingModel;
      },
      get wiredTradingModel() {
        return inventory.wiredTradingModel;
      },
      get wiredTradeRequirementsModel() {
        return inventory.wiredTradingModel?.tradeRequirementsModel ?? null;
      },
      closeView: __name(() => inventory.closeView(), "closeView"),
      showView: __name(() => inventory.showView(), "showView"),
      updateUnseenItemCounts: __name(() => inventory.updateUnseenItemCounts(), "updateUnseenItemCounts"),
      setInventoryCategoryInit: __name(
        (categoryId, init = true) => inventory.setInventoryCategoryInit(categoryId, init),
        "setInventoryCategoryInit",
      ),
      checkCategoryInitilization: __name(
        (categoryId) => inventory.checkCategoryInitilization(categoryId),
        "checkCategoryInitilization",
      ),
      canUserOfferToTrade: __name(() => inventory.canUserOfferToTrade(), "canUserOfferToTrade"),
      requestSelectedFurniToMover: __name(
        (furnitureItem) => inventory.requestSelectedFurniToMover(furnitureItem),
        "requestSelectedFurniToMover",
      ),
      recycleSelectedFurni: __name(() => inventory.recycleSelectedFurni(), "recycleSelectedFurni"),
      getFurnitureData: __name(
        (typeId, productType) => inventory.getFurnitureData(typeId, productType),
        "getFurnitureData",
      ),
      getFurnitureDataByName: __name(
        (furnitureName, productType, unused = 0) =>
          inventory.getFurnitureDataByName(furnitureName, productType, unused),
        "getFurnitureDataByName",
      ),
      getBoolean: __name((key) => inventory.getBoolean(key), "getBoolean"),
      getInteger: __name((key, defaultValue = 0) => inventory.getInteger(key, defaultValue), "getInteger"),
      getProperty: __name((key, defaultValue = "") => inventory.getProperty(key, defaultValue), "getProperty"),
    };
  }
  resolveInventoryCategory(categoryId) {
    return categoryId === InventoryCategory.RENTABLES ? InventoryCategory.FURNITURE : categoryId;
  }
};
