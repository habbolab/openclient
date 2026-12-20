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
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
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
            callback: __name(() => this.furniModel?._rf840f3b5244bb4(), "callback"),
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
            type: SessionDataEvent._rdafd2ce947d42d,
            callback: __name(() => this.furniModel?.updateView(), "callback"),
          },
          {
            type: SessionDataEvent._rff375bf51cf176,
            callback: __name(() => this.furniModel?._rfb5f839bcb1e5f(), "callback"),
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
        { type: RoomSessionEvent.STARTED, callback: __name((e) => this.roomSessionEventHandler(e), "callback") },
        { type: RoomSessionEvent.ENDED, callback: __name((e) => this.roomSessionEventHandler(e), "callback") },
        {
          type: RoomSessionPropertyUpdateEvent.ALLOW_PETS,
          callback: __name((e) => this.roomSessionEventHandler(e), "callback"),
        },
      ]),
      new ComponentDependency(new IIDHabboToolbar(), null, false, [
        {
          type: HabboToolbarEvent.TOOLBAR_CLICK,
          callback: __name((e) => this.habboToolbarEventHandler(e), "callback"),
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
      for (let e of this._inventories?.getValues() ?? []) e?.dispose?.();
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
  getProperty(e, t) {
    if (typeof t == "string") {
      let property = super.getProperty(e);
      return property.length > 0 ? property : t;
    }
    return super.getProperty(e, t ?? null);
  }
  getModel(e) {
    if (!this._isInitialized) {
      this.init();
    }
    return this._inventories?.getValue(this.resolveInventoryCategory(e)) ?? null;
  }
  getCategoryWindowContainer(e) {
    return this._inventories?.getValue(this.resolveInventoryCategory(e))?.getWindowContainer?.() ?? null;
  }
  getCategorySubWindowContainer(e) {
    return this.getCategoryWindowContainer(e);
  }
  getActivatedAvatarEffects() {
    return this.effectsModel?.getEffects(InventoryEffectsModel.FILTER_INCLUDE_ACTIVE) ?? [];
  }
  getAvatarEffects() {
    return this.effectsModel?.getEffects() ?? [];
  }
  setEffectSelected(e) {
    this.effectsModel?.useEffect(e);
    this.notifyChangedEffects();
  }
  setEffectDeselected(e) {
    this.effectsModel?.stopUsingEffect(e, true);
    this.notifyChangedEffects();
  }
  deselectAllEffects(e = false) {
    this.effectsModel?.stopUsingAllEffects(true, true, e);
    this.notifyChangedEffects();
  }
  getAvatarEffect(e) {
    return this.effectsModel?.getEffectInterface(e) ?? null;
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
  toggleInventoryPage(currentCategoryId, t = null, r = false) {
    this._currentCategoryId = currentCategoryId;
    if (this._view?.toggleCategoryView(currentCategoryId, false, r) ?? false) {
      this.inventoryViewOpened(currentCategoryId);
      if (t != null) {
        this._inventories?.getValue(this._currentCategoryId)?.selectItemById?.(t);
      }
    } else {
      this.events.dispatchEvent?.(new FlashEvent(HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_CLOSED));
    }
  }
  toggleInventorySubPage(e) {
    switch (e) {
      case InventorySubCategory.TRADING:
      case InventorySubCategory.WIRED_TRADING:
        this._view?.toggleCategoryView(InventoryCategory.FURNITURE, false);
        break;
    }
    this._view?.toggleSubCategoryView(e, false);
    for (let t of this._inventories?.getValues() ?? []) t?.subCategorySwitch?.(e);
  }
  updateSubView() {
    this._view?.updateSubCategoryView();
  }
  closingInventoryView() {
    for (let e of this._inventories?.getValues() ?? []) e?.closingInventoryView?.();
    this.events.dispatchEvent?.(new FlashEvent(HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_CLOSED));
  }
  preparingInventoryView() {
    if (!this._isInitialized) {
      this.init();
    }
  }
  inventoryViewOpened(e) {
    for (let t of this._inventories?.getValues() ?? []) t?.categorySwitch?.(e);
  }
  setupTrading(e, t) {
    if (!this._isInitialized) {
      this.init();
    }
    this.tradingModel?.requestOpenTrading(e);
  }
  setupRecycler(e) {
    if (this.recyclerModel != null) {
      if (e) {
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
    let t = this.furniModel?.getSelectedItem()?.peek() ?? null;
    if (recycler == null || t == null) return;
    let r = t.isWallItem
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    recycler.placeObjectAtSlot(-1, t.id, r, t.type, String(t.extra), true);
  }
  returnInventoryFurniFromRecycler(e) {
    return this.recyclerModel?.releaseFurni(e) ?? false;
  }
  canUserOfferToTrade() {
    return this.wiredTradingModel?.running ? true : (this.tradingModel?.ownUserCanTrade ?? false);
  }
  setInventoryCategoryInit(e, t = true) {
    if (t) {
      let r = this.resolveInventoryCategory(e);
      if (!this._initedInventoryCategories.includes(r)) {
        this._initedInventoryCategories.push(r);
        return true;
      }
    } else {
      let r = this.resolveInventoryCategory(e);
      let index = this._initedInventoryCategories.indexOf(r);
      if (index >= 0) {
        this._initedInventoryCategories.splice(index, 1);
      }
      if (this._view?.isVisible ?? false) {
        this.requestInventoryCategoryInit(r);
      }
    }
    return false;
  }
  isInventoryCategoryInit(e) {
    return this._initedInventoryCategories.includes(this.resolveInventoryCategory(e));
  }
  checkCategoryInitilization(e) {
    return this.isInventoryCategoryInit(e) ? true : (this.requestInventoryCategoryInit(e), false);
  }
  requestInventoryCategoryInit(e) {
    this._inventories?.getValue(this.resolveInventoryCategory(e))?.requestInitialization?.();
  }
  updateView(e) {
    this._inventories?.getValue(this.resolveInventoryCategory(e))?.updateView?.();
  }
  notifyChangedEffects() {
    this.events.dispatchEvent?.(new HabboInventoryEffectsEvent(HabboInventoryEffectsEvent.EFFECTS_CHANGED));
  }
  requestSelectedFurniToMover(furnitureItem) {
    let t = furnitureItem.isWallItem
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    return furnitureItem.category === FurniCategory.POSTER
      ? (this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          furnitureItem.id,
          t,
          furnitureItem.type,
          furnitureItem.stuffData.getLegacyString(),
        ) ?? false)
      : (this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          furnitureItem.id,
          t,
          furnitureItem.type,
          String(furnitureItem.extra),
          furnitureItem.stuffData,
        ) ?? false);
  }
  getFloorItemById(e) {
    for (let t of this.furniModel?.furniData ?? []) {
      let item = t.getItem(e);
      if (item != null && !item.isWallItem) return item;
    }
    return null;
  }
  getWallItemById(e) {
    for (let t of this.furniModel?.furniData ?? []) {
      let item = t.getItem(e);
      if (item != null && item.isWallItem) return item;
    }
    return null;
  }
  getNonRentedInventoryIds(e, t, r) {
    return (this.furniModel?.getGroupItemByItemTypeId(t, r) ?? null)?.getNonRentedFurnitureIds() ?? null;
  }
  placePetToRoom(e, t = false) {
    return this.petsModel?.placePetToRoom(e, t) ?? false;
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
  removeUnseenFurniCounter(e) {
    let t = this.furniModel?.removeUnseenFurniCounter(e) ?? false;
    if (t) {
      this.updateUnseenItemCounts();
    }
    return t;
  }
  removeUnseenPetCounter(e) {
    let t = this.petsModel?.removeUnseenFurniCounter(e) ?? false;
    if (t) {
      this.updateUnseenItemCounts();
    }
    return t;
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
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2))
      switch (t[1]) {
        case "open":
          if (t.length === 2) {
            this.toggleInventoryPage(InventoryCategory.FURNITURE);
          } else {
            if (t.length === 3) {
              this.toggleInventoryPage(t[2] ?? InventoryCategory.FURNITURE);
            } else {
              if (t.length === 4) {
                this.toggleInventoryPage(t[2] ?? InventoryCategory.FURNITURE, t[3] ?? null);
              }
            }
          }
          break;
      }
  }
  getAllMyBadgeIds(e) {
    let badgesModel = this.badgesModel;
    let r = [];
    if (badgesModel == null) return r;
    // patch 042-catalog-badges-full-list
    if (!this.isInventoryCategoryInit(InventoryCategory.BADGES) && !this._badgesInitRequested) {
      badgesModel.requestInitialization();
      this._badgesInitRequested = true;
      // end patch 042-catalog-badges-full-list
    }
    for (let a of badgesModel.getBadges())
      if (e == null || !e.includes(a.badgeId)) {
        r.push(a.badgeId);
      }
    return r;
  }
  hasFigureSetIdInInventory(figureSetId) {
    return this._figureSetIds.includes(figureSetId);
  }
  hasBoundFigureSetFurniture(boundFurnitureName) {
    return this._boundFurnitureNames.includes(boundFurnitureName);
  }
  updatePurchasedFigureSetIds(e, t) {
    this._figureSetIds = [...e];
    this._boundFurnitureNames = [...t];
  }
  setClubStatus(e, t, r, a, s, o, d, c) {
    this._purse.clubPeriods = e;
    this._purse.clubDays = t;
    this._purse.clubHasEverBeenMember = r;
    this._purse.isVIP = a;
    this._purse.clubIsExpiring = s;
    this._purse.citizenshipVipIsExpiring = o;
    this._purse.minutesUntilExpiration = d;
    this._purse.minutesSinceLastModified = c;
    this.events.dispatchEvent?.(new HabboInventoryHabboClubEvent(HabboInventoryHabboClubEvent.HABBO_CLUB_CHANGED));
  }
  habboToolbarEventHandler = __name((e) => {
    this._view?.onHabboToolbarEvent(e);
  }, "habboToolbarEventHandler");
  roomSessionEventHandler = __name((e) => {
    switch (e.type) {
      case RoomSessionEvent.STARTED:
        this._currentRoomSession = e.session;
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
    let e = this;
    return {
      get events() {
        return e.events;
      },
      get isVisible() {
        return e.isVisible;
      },
      get view() {
        return e.view;
      },
      get currentCategoryId() {
        return e.currentCategoryId;
      },
      get roomSession() {
        return e.roomSession;
      },
      get unseenItemTracker() {
        return e.unseenItemTracker;
      },
      get localization() {
        return e.localization;
      },
      closeView: __name(() => e.closeView(), "closeView"),
      showView: __name(() => e.showView(), "showView"),
      goToRoom: __name((t) => e.context.createLinkEvent(`navigator/goto/${t}`), "goToRoom"),
      updateUnseenItemCounts: __name(() => e.updateUnseenItemCounts(), "updateUnseenItemCounts"),
      setInventoryCategoryInit: __name((t, r = true) => {
        e.setInventoryCategoryInit(t, r);
      }, "setInventoryCategoryInit"),
    };
  }
  createBotsModelDeps() {
    let e = this;
    return {
      get events() {
        return e.events;
      },
      get isVisible() {
        return e.isVisible;
      },
      get view() {
        return e.view;
      },
      get currentCategoryId() {
        return e.currentCategoryId;
      },
      get roomSession() {
        return e.roomSession;
      },
      get unseenItemTracker() {
        return e.unseenItemTracker;
      },
      closeView: __name(() => e.closeView(), "closeView"),
      showView: __name(() => e.showView(), "showView"),
      updateUnseenItemCounts: __name(() => e.updateUnseenItemCounts(), "updateUnseenItemCounts"),
    };
  }
  createCollectiblesModelDeps() {
    let e = this;
    return {
      get events() {
        return e.events;
      },
      get isVisible() {
        return e.isVisible;
      },
      get view() {
        return e.view;
      },
      get assets() {
        return e.assets;
      },
      get windowManager() {
        return e.windowManager;
      },
      get catalog() {
        return e.habboCatalog;
      },
      get localization() {
        return e.localization;
      },
      get currentCategoryId() {
        return e.currentCategoryId;
      },
      get unseenItemTracker() {
        return e.unseenItemTracker;
      },
      get tradingModel() {
        return e._inventories?.getValue(InventorySubCategory.TRADING);
      },
      checkCategoryInitilization: __name((t) => e.checkCategoryInitilization(t), "checkCategoryInitilization"),
      setInventoryCategoryInit: __name((t, r = true) => {
        e.setInventoryCategoryInit(t, r);
      }, "setInventoryCategoryInit"),
      updateUnseenItemCounts: __name(() => e.updateUnseenItemCounts(), "updateUnseenItemCounts"),
    };
  }
  createFurniModelDeps() {
    let e = this;
    return {
      get events() {
        return e.events;
      },
      get isVisible() {
        return e.isVisible;
      },
      get view() {
        return e.view;
      },
      get currentCategoryId() {
        return e.currentCategoryId;
      },
      get roomSession() {
        return e.roomSession;
      },
      get unseenItemTracker() {
        return e.unseenItemTracker;
      },
      get localization() {
        return e.localization;
      },
      get sessionData() {
        return e.sessionData;
      },
      get mergeRentFurni() {
        return e.mergeRentFurni;
      },
      get web3tradeEnabled() {
        return e.web3tradeEnabled;
      },
      get marketplaceModel() {
        return e.marketplaceModel;
      },
      get recyclerModel() {
        return e.recyclerModel;
      },
      get activeTradingModel() {
        return e.activeTradingModel;
      },
      get wiredTradingModel() {
        return e.wiredTradingModel;
      },
      get wiredTradeRequirementsModel() {
        return e.wiredTradingModel?.tradeRequirementsModel ?? null;
      },
      closeView: __name(() => e.closeView(), "closeView"),
      showView: __name(() => e.showView(), "showView"),
      updateUnseenItemCounts: __name(() => e.updateUnseenItemCounts(), "updateUnseenItemCounts"),
      setInventoryCategoryInit: __name((t, r = true) => e.setInventoryCategoryInit(t, r), "setInventoryCategoryInit"),
      checkCategoryInitilization: __name((t) => e.checkCategoryInitilization(t), "checkCategoryInitilization"),
      canUserOfferToTrade: __name(() => e.canUserOfferToTrade(), "canUserOfferToTrade"),
      requestSelectedFurniToMover: __name((t) => e.requestSelectedFurniToMover(t), "requestSelectedFurniToMover"),
      recycleSelectedFurni: __name(() => e.recycleSelectedFurni(), "recycleSelectedFurni"),
      getFurnitureData: __name((t, r) => e.getFurnitureData(t, r), "getFurnitureData"),
      getFurnitureDataByName: __name((t, r, a = 0) => e.getFurnitureDataByName(t, r, a), "getFurnitureDataByName"),
      getBoolean: __name((t) => e.getBoolean(t), "getBoolean"),
      getInteger: __name((t, r = 0) => e.getInteger(t, r), "getInteger"),
      getProperty: __name((t, r = "") => e.getProperty(t, r), "getProperty"),
    };
  }
  resolveInventoryCategory(e) {
    return e === InventoryCategory.RENTABLES ? InventoryCategory.FURNITURE : e;
  }
};
