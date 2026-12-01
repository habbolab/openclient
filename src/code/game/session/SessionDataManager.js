var SessionDataManager = class SessionDataManager extends Component {
  static {
    __name(this, "SessionDataManager");
  }
  static SETUP_WITHOUT_COMMUNICATION = 1;
  _id = 0;
  _name = "";
  _figure = "";
  _gender = "";
  _realName = "";
  _respectTotal = 0;
  _respectLeft = 0;
  _respectReplenishesLeft = 0;
  _maxRespectPerDay = 0;
  _petRespectLeft = 0;
  _nameChangeAllowed = true;
  _nftChatStyles = [];
  _purchasableChatStyles = [];
  _systemOpen = false;
  _systemShutDown = false;
  _products = {};
  _productDataParser = null;
  _floorItems = new HabboMap();
  _wallItems = new HabboMap();
  _floorItemIds = new HabboMap();
  _wallItemIds = new HabboMap();
  _furnitureDataParser = null;
  _pendingFurnitureDataParser = null;
  _badgeImageManager = null;
  _furniIconImageManager = null;
  _productsReady = false;
  _productDataListeners = [];
  _furniDataListeners = [];
  _clubLevel = HabboClubLevelEnum.NO_CLUB;
  _securityLevel = 0;
  _topSecurityLevel = 0;
  _noobnessLevel = -1;
  _isAmbassador = false;
  _isEmailVerified = false;
  _isRoomCameraFollowDisabled = false;
  _uiFlags = 0;
  _accountSafetyLocked = false;
  _mysteryBoxColor = "";
  _mysteryKeyColor = "";
  _furnitureReady = false;
  _furniDataListenersNotified = false;
  _newFurniDataHash = null;
  _focusLost = false;
  _focusListenersAdded = false;
  constructor(e, r = 0, t = null) {
    super(e, r, t);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboWindowManager(),
        (e) => {
          this._windowManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (e) => {
          this._communication = e;
        },
        (this.flags & SessionDataManager.SETUP_WITHOUT_COMMUNICATION) === 0,
      ),
      new ComponentDependency(new IIDHabboConfigurationManager(), null, true, [
        { type: FlashEvent.COMPLETE, callback: this.onConfigurationCompleted.bind(this) },
      ]),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localization = e;
      }),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (e) => {
          this._roomSessionManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboNotifications(),
        (e) => {
          this._notifications = e;
        },
        false,
      ),
    ]);
  }
  initComponent() {
    if (this._communication != null) {
      this._communication.addHabboConnectionMessageEvent(new UserRightsMessageEvent(this.onUserRights));
      this._communication.addHabboConnectionMessageEvent(new UserObjectEvent(this.onUserObject));
      this._communication.addHabboConnectionMessageEvent(new FigureUpdateEvent(this.onFigureUpdate));
      this._communication.addHabboConnectionMessageEvent(new UserChangeMessageEvent(this.onUserChange));
      this._communication.addHabboConnectionMessageEvent(new UserNameChangedMessageEvent(this.onUserNameChange));
      this._communication.addHabboConnectionMessageEvent(
        new ChangeUserNameResultMessageEvent(this.onChangeUserNameResult),
      );
      this._communication.addHabboConnectionMessageEvent(new AvailabilityStatusMessageEvent(this.onAvailabilityStatus));
      this._communication.addHabboConnectionMessageEvent(new PetRespectFailedEvent(this.onPetRespectFailed));
      this._communication.addHabboConnectionMessageEvent(new RoomReadyMessageEvent(this.onRoomReady));
      this._communication.addHabboConnectionMessageEvent(
        new AccountSafetyLockStatusChangeMessageEvent(this.onAccountSafetyLockStatusChanged),
      );
      this._communication.addHabboConnectionMessageEvent(new MysteryBoxKeysMessageEvent(this.onMysteryBoxKeys));
      this._communication.addHabboConnectionMessageEvent(new NoobnessLevelMessageEvent(this.onNoobnessLevelEvent));
      this._communication.addHabboConnectionMessageEvent(new InClientLinkMessageEvent(this.onInClientLink));
      this._communication.addHabboConnectionMessageEvent(new AccountPreferencesEvent(this.onAccountPreferences));
      this._communication.addHabboConnectionMessageEvent(new EmailStatusResultEvent(this.onEmailStatus));
      this._communication.addHabboConnectionMessageEvent(new UserNftChatStylesMessageEvent(this.onNftChatStyles));
      this._communication.addHabboConnectionMessageEvent(
        new UserPurchasableChatStylesMessageEvent(this.onPurchasableChatStyles),
      );
      this._communication.addHabboConnectionMessageEvent(
        new UserPurchasableChatStyleChangedMessageEvent(this.onPurchasableChatStyleChanged),
      );
    }
    this._groupInfoManager = new HabboGroupInfoManager(this);
    this._ignoredUsersManager = new IgnoredUsersManager(this);
    this._blockedUsersManager = new BlockedUsersManager(this);
    this._perkManager = new PerkManager(this);
    if (this._communication != null) {
      this.addFocusListeners();
      this.initSessionData();
    }
  }
  dispose() {
    if (!this.disposed) {
      this.removeFocusListeners();
      this._floorItems.dispose();
      this._wallItems.dispose();
      this._floorItemIds.dispose();
      this._wallItemIds.dispose();
      this._blockedUsersManager?.dispose();
      this._blockedUsersManager = null;
      this._ignoredUsersManager?.dispose();
      this._ignoredUsersManager = null;
      this._groupInfoManager?.dispose();
      this._groupInfoManager = null;
      this._perkManager?.dispose();
      this._perkManager = null;
      this._furnitureDataParser?.dispose();
      this._furnitureDataParser = null;
      this._pendingFurnitureDataParser?.dispose();
      this._pendingFurnitureDataParser = null;
      this._productDataParser?.dispose();
      this._productDataParser = null;
      this._badgeImageManager?.dispose();
      this._badgeImageManager = null;
      this._furniIconImageManager?.dispose();
      this._furniIconImageManager = null;
      super.dispose();
    }
  }
  get systemOpen() {
    return this._systemOpen;
  }
  get systemShutDown() {
    return this._systemShutDown;
  }
  get topSecurityLevel() {
    return this._topSecurityLevel;
  }
  get clubLevel() {
    return this._clubLevel;
  }
  get hasVip() {
    return HabboClubLevelEnum.HasVip(this._clubLevel);
  }
  get hasClub() {
    return HabboClubLevelEnum.HasClub(this._clubLevel);
  }
  get isNoob() {
    return this._noobnessLevel !== NoobnessLevelEnum.OLD_IDENTITY;
  }
  get isRealNoob() {
    return this._noobnessLevel === NoobnessLevelEnum.REAL_NOOB;
  }
  get userId() {
    return this._id;
  }
  get userName() {
    return this._name;
  }
  get realName() {
    return this._realName;
  }
  get figure() {
    return this._figure;
  }
  get gender() {
    return this._gender;
  }
  set newFurniDataHash(e) {
    this._newFurniDataHash = e;
  }
  get nameChangeAllowed() {
    return this._nameChangeAllowed;
  }
  get isAnyRoomController() {
    return this._securityLevel >= SecurityLevelEnum.MODERATOR;
  }
  get isAmbassador() {
    return this._isAmbassador;
  }
  get isEmailVerified() {
    return this._isEmailVerified;
  }
  get mysteryBoxColor() {
    return this._mysteryBoxColor;
  }
  get mysteryKeyColor() {
    return this._mysteryKeyColor;
  }
  get respectLeft() {
    return this._respectLeft;
  }
  get respectReplenishesLeft() {
    return this._respectReplenishesLeft;
  }
  get petRespectLeft() {
    return this._petRespectLeft;
  }
  get communication() {
    return this._communication;
  }
  get roomSessionManager() {
    return this._roomSessionManager;
  }
  get windowManager() {
    return this._windowManager;
  }
  get localization() {
    return this._localization;
  }
  get perksReady() {
    return this._perkManager?.isReady ?? false;
  }
  get currentTalentTrack() {
    return this.getBoolean("talent.track.citizenship.enabled") && !this.isPerkAllowed(PerkEnum.CITIZEN)
      ? TalentEnum.CITIZENSHIP
      : TalentEnum.HELPER;
  }
  get isRoomCameraFollowDisabled() {
    return this._isRoomCameraFollowDisabled;
  }
  get uiFlags() {
    return this._uiFlags;
  }
  get notifications() {
    return this._notifications;
  }
  hasSecurity(e) {
    return this._securityLevel >= e;
  }
  setRoomCameraFollowDisabled(e) {
    this._isRoomCameraFollowDisabled = e;
  }
  setFriendBarState(e) {
    this.setUIFlag(UiFlagsEnum.FRIEND_BAR_OPEN, e);
  }
  setRoomToolsState(e) {
    this.setUIFlag(UiFlagsEnum.ROOM_TOOLS_OPEN, e);
  }
  refreshFurniData() {
    this._floorItems = new HabboMap();
    this._wallItems = new HabboMap();
    this._floorItemIds = new HabboMap();
    this._wallItemIds = new HabboMap();
    this.initFurnitureData(false);
  }
  getBadgeImage(e) {
    return this._badgeImageManager?.getBadgeImage(e) ?? null;
  }
  getBadgeSmallImage(e) {
    return this._badgeImageManager?.getSmallBadgeImage(e) ?? null;
  }
  getBadgeImageAssetName(e) {
    return this._badgeImageManager?.getBadgeImageAssetName(e) ?? null;
  }
  getBadgeImageSmallAssetName(e) {
    return this._badgeImageManager?.getSmallScaleBadgeAssetName(e) ?? null;
  }
  requestBadgeImage(e) {
    return this._badgeImageManager?.getBadgeImage(e, BadgeImageManager.TYPE_NORMAL, false) ?? null;
  }
  getBadgeImageWithInfo(e) {
    return this._badgeImageManager?.getBadgeImageWithInfo(e) ?? new BadgeInfo(new BitmapData(1, 1, true, 0), true);
  }
  getGroupBadgeId(e) {
    return this._groupInfoManager?.getBadgeId(e) ?? "";
  }
  getGroupBadgeImage(e) {
    return this._badgeImageManager?.getBadgeImage(e, BadgeImageManager.TYPE_GROUP) ?? null;
  }
  getGroupBadgeSmallImage(e) {
    return this._badgeImageManager?.getSmallBadgeImage(e, BadgeImageManager.TYPE_GROUP) ?? null;
  }
  getGroupBadgeAssetName(e) {
    return this._badgeImageManager?.getBadgeImageAssetName(e, BadgeImageManager.TYPE_GROUP) ?? null;
  }
  getGroupBadgeSmallAssetName(e) {
    return this._badgeImageManager?.getSmallScaleBadgeAssetName(e, BadgeImageManager.TYPE_GROUP) ?? null;
  }
  getFurniIconImage(e, r, t) {
    return this._furniIconImageManager?.getFurniIconImage(e, r, t) ?? null;
  }
  getFurniIconImageAssetName(e, r, t) {
    return this._furniIconImageManager?.getFurniIconImageAssetName(e, r, t) ?? null;
  }
  isAccountSafetyLocked() {
    return this._accountSafetyLocked;
  }
  isIgnored(e) {
    return this._ignoredUsersManager?.isIgnored(e) ?? false;
  }
  ignoreUser(e) {
    this._ignoredUsersManager?.ignoreUser(e);
  }
  unignoreUser(e) {
    this._ignoredUsersManager?.unignoreUser(e);
  }
  isBlocked(e) {
    return this._blockedUsersManager?.isBlocked(e) ?? false;
  }
  blockUser(e) {
    this._blockedUsersManager?.blockUser(e);
  }
  unblockUser(e) {
    this._blockedUsersManager?.unblockUser(e);
  }
  giveRespect(e) {
    if (e >= 0 && this._respectLeft > 0) {
      this.send(new RespectUserMessageComposer(e));
      this._respectLeft -= 1;
    }
  }
  replenishRespect() {
    this.send(new ReplenishRespectMessageComposer());
    this._respectReplenishesLeft -= 1;
    this._respectLeft = this._maxRespectPerDay;
  }
  giveRespectFailed() {
    this._respectLeft += 1;
  }
  givePetRespect(e) {
    if (e >= 0 && this._petRespectLeft > 0) {
      this.send(new RespectPetMessageComposer(e));
      this._petRespectLeft -= 1;
    }
  }
  getCreditVaultStatus() {
    this.send(new CreditVaultStatusMessageComposer());
  }
  getIncomeRewardStatus() {
    this.send(new IncomeRewardStatusMessageComposer());
  }
  withdrawCreditVault() {
    this.send(new WithdrawCreditVaultMessageComposer());
  }
  claimReward(e) {
    this.send(new IncomeRewardClaimMessageComposer(e));
  }
  getProductData(e) {
    if (!this._productsReady) {
      this.loadProductData();
    }
    return this._products[e] ?? null;
  }
  getFloorItemData(e) {
    return this._floorItems.getValue(e) ?? null;
  }
  getFloorItemsDataByCategory(e) {
    return this._floorItems.getValues().filter((r) => r.category === e);
  }
  getWallItemData(e) {
    return this._wallItems.getValue(e) ?? null;
  }
  getFloorItemDataByName(e, r = 0) {
    let t = this._floorItemIds.getValue(e)?.[r];
    return t != null ? this.getFloorItemData(t) : null;
  }
  getWallItemDataByName(e, r = 0) {
    let t = this._wallItemIds.getValue(e)?.[r];
    return t != null ? this.getWallItemData(t) : null;
  }
  getAllFloorItemDatas() {
    return this._floorItems.getValues();
  }
  getAllWallItemDatas() {
    return this._wallItems.getValues();
  }
  openHabboHomePage(e, r) {
    if (!this.propertyExists("link.format.userpage")) return;
    let t = this.getProperty("link.format.userpage");
    t = t.replace("%ID%", String(e));
    t = t.replace("%username%", r);
    HabboWebTools.navigateToURL(t, "habboMain");
  }
  pickAllFurniture(e) {
    this.confirmSpecialCommand(e, "${room.confirm.pick_all}", ":pickall");
  }
  resetScores(e) {
    this.confirmSpecialCommand(e, "${room.confirm.resetscores}", ":resetscores");
  }
  ejectAllFurniture(e, r) {
    this.confirmSpecialCommand(e, "${room.confirm.eject_all}", r);
  }
  ejectPets(e) {
    let r = this._roomSessionManager?.getSession(e) ?? null;
    if (r != null && (r.isRoomOwner || this.isAnyRoomController)) {
      this.sendSpecialCommandMessage(":ejectpets");
    }
  }
  loadProductData(e = null) {
    return this._productsReady
      ? true
      : (e != null && !this._productDataListeners.includes(e) && this._productDataListeners.push(e), false);
  }
  getFurniData(e) {
    return this._floorItems.length === 0
      ? (this._furniDataListeners.includes(e) || this._furniDataListeners.push(e), null)
      : this._floorItems.getValues().concat(this._wallItems.getValues());
  }
  addProductsReadyEventListener(e) {
    if (this._productsReady) {
      e.productDataReady();
      return;
    }
    if (!this._productDataListeners.includes(e)) {
      this._productDataListeners.push(e);
    }
  }
  isPerkAllowed(e) {
    return this._perkManager?.isPerkAllowed(e) ?? false;
  }
  getPerkErrorMessage(e) {
    return this._perkManager?.getPerkErrorMessage(e) ?? "";
  }
  sendSpecialCommandMessage(e) {
    this.send(new ChatMessageComposer(e));
  }
  pickAllBuilderFurniture(e) {
    this.confirmSpecialCommand(e, "${room.confirm.pick_all_bc}", ":pickallbc");
  }
  removeFurniDataListener(e) {
    let r = this._furniDataListeners.indexOf(e);
    if (r >= 0) {
      this._furniDataListeners.splice(r, 1);
    }
  }
  hasNftChatStyle(e) {
    return this._nftChatStyles.includes(e);
  }
  hasPurchasableChatStyle(e) {
    return this._purchasableChatStyles.includes(e);
  }
  getXmlWindow(e) {
    try {
      let t = this.assets.getAssetByName(e);
      return this._windowManager?.buildFromXML(xmlFactory(String(t?.content ?? ""))) ?? null;
    } catch {
      return null;
    }
  }
  send(e) {
    this._communication?.connection.send(e);
  }
  onConfigurationCompleted(e) {
    this._products = {};
    this._floorItems = new HabboMap();
    this._wallItems = new HabboMap();
    this._floorItemIds = new HabboMap();
    this._wallItemIds = new HabboMap();
    this.initFurnitureData();
    this.initProductData();
    this.initBadgeImageManager();
    this.initFurniIconImageManager();
  }
  initSessionData() {
    this._ignoredUsersManager?.initIgnoreList();
    this._blockedUsersManager?.initBlockList();
    this.send(new GetUserNftChatStylesMessageComposer());
    this.send(new GetDailyTasksComposer());
    this.getIncomeRewardStatus();
  }
  addFocusListeners() {
    if (!(this._focusListenersAdded || typeof window > "u")) {
      window.addEventListener("blur", this.onClientFocusLost);
      window.addEventListener("focus", this.onClientFocusGained);
      if (typeof document < "u") {
        document.addEventListener("visibilitychange", this.onDocumentVisibilityChange);
        if (document.visibilityState === "hidden") {
          this.onClientFocusLost();
        }
      }
      this._focusListenersAdded = true;
    }
  }
  removeFocusListeners() {
    if (!(!this._focusListenersAdded || typeof window > "u")) {
      window.removeEventListener("blur", this.onClientFocusLost);
      window.removeEventListener("focus", this.onClientFocusGained);
      if (typeof document < "u") {
        document.removeEventListener("visibilitychange", this.onDocumentVisibilityChange);
      }
      this._focusListenersAdded = false;
    }
  }
  onClientFocusLost = __name(() => {
    if (!this._focusLost) {
      this._focusLost = true;
      this.send(new ClientFocusLostMessageComposer());
    }
  }, "onClientFocusLost");
  onClientFocusGained = __name(() => {
    if (this._focusLost) {
      this._focusLost = false;
      this.send(new ClientFocusGainedMessageComposer());
    }
  }, "onClientFocusGained");
  onDocumentVisibilityChange = __name(() => {
    if (document.visibilityState === "hidden") {
      this.onClientFocusLost();
      return;
    }
    this.onClientFocusGained();
  }, "onDocumentVisibilityChange");
  initBadgeImageManager() {
    if (this._badgeImageManager == null) {
      this._badgeImageManager = new BadgeImageManager(this.assets, this.events, this);
    }
  }
  initFurniIconImageManager() {
    if (this._furniIconImageManager == null) {
      this._furniIconImageManager = new FurniIconImageManager(this.assets, this.events, this, this);
    }
  }
  initFurnitureData(e = true) {
    this._pendingFurnitureDataParser?.dispose();
    this._pendingFurnitureDataParser = new FurnitureDataParser(
      this._floorItems,
      this._wallItems,
      this._floorItemIds,
      this._wallItemIds,
      this._localization,
      e,
      this.getBoolean("furni.descriptions.enabled"),
    );
    this._pendingFurnitureDataParser.addEventListener(FurnitureDataParser.READY, this.furnitureReadyListener);
    let r = this.resolveFurniDataUrl();
    if (r.length > 0) {
      this._pendingFurnitureDataParser.loadData(r);
    }
  }
  initProductData() {
    this._productDataParser?.dispose();
    this._productDataParser = new ProductDataParser(
      this.resolveProductDataUrl(),
      this._products,
      this.getBoolean("furni.descriptions.enabled"),
    );
    this._productDataParser.addEventListener(ProductDataParser.READY, this.productsReadyListener);
  }
  resolveFurniDataUrl() {
    let e = this._localization?.getGameDataResources() ?? null;
    let r = e?.getFurniDataUrl() ?? "";
    let t = this._newFurniDataHash ?? e?.getFurniDataHash() ?? "";
    return r.length > 0 && t.length > 0 ? `${r}/${t}` : this.getProperty("furnidata.load.url");
  }
  resolveProductDataUrl() {
    let e = this._localization?.getGameDataResources() ?? null;
    let r = e?.getProductDataUrl() ?? "";
    let t = e?.getProductDataHash() ?? "";
    return r.length > 0 && t.length > 0 ? `${r}/${t}` : this.getProperty("productdata.load.url");
  }
  get furnitureReadyListener() {
    this._furnitureReadyListener ??= (e) => this.onFurnitureReady(e);
    return this._furnitureReadyListener;
  }
  get productsReadyListener() {
    this._productsReadyListener ??= (e) => this.onProductsReady(e);
    return this._productsReadyListener;
  }
  onFurnitureReady(e) {
    this._pendingFurnitureDataParser?.removeEventListener(FurnitureDataParser.READY, this.furnitureReadyListener);
    this._furnitureDataParser?.dispose();
    this._furnitureDataParser = this._pendingFurnitureDataParser;
    this._pendingFurnitureDataParser = null;
    this._furnitureReady = true;
    if (!this._furniDataListenersNotified) {
      this.notifyFurniDataListeners();
    }
  }
  onUserRights = __name((e) => {
    let r = e;
    this._clubLevel = r.clubLevel !== HabboClubLevelEnum.NO_CLUB ? HabboClubLevelEnum.VIP : HabboClubLevelEnum.NO_CLUB;
    this._securityLevel = r.securityLevel;
    this._topSecurityLevel = Math.max(this._topSecurityLevel, r.securityLevel);
    this._isAmbassador = r.isAmbassador;
  }, "onUserRights");
  onNoobnessLevelEvent = __name((e) => {
    this._noobnessLevel = e.noobnessLevel;
    if (this._noobnessLevel !== NoobnessLevelEnum.OLD_IDENTITY) {
      this.context.configuration?.setProperty("new.identity", "1");
    }
  }, "onNoobnessLevelEvent");
  onUserObject = __name((e) => {
    let r = ClassUtils.getParserAs(e, UserObjectMessageParser);
    if (r != null) {
      this._id = r.id;
      this._name = r.name;
      this._respectTotal = r.respectTotal;
      this._respectLeft = r.respectLeft;
      this._respectReplenishesLeft = r.respectReplenishesLeft;
      this._maxRespectPerDay = r.maxRespectPerDay;
      this._petRespectLeft = r.petRespectLeft;
      this._figure = r.figure;
      this._gender = r.sex;
      this._realName = r.realName;
      this._nameChangeAllowed = r.nameChangeAllowed;
      this._accountSafetyLocked = r.accountSafetyLocked;
      this.updateDocumentTitle(this._name);
    }
  }, "onUserObject");
  onUserChange = __name((e) => {
    let r = e;
    if (r.id === -1) {
      this._figure = r.figure;
      this._gender = r.sex;
    }
  }, "onUserChange");
  onFigureUpdate = __name((e) => {
    let r = e;
    this._figure = r.figure;
    this._gender = r.gender;
    HabboWebTools.updateFigure(this._figure);
  }, "onFigureUpdate");
  onNftChatStyles = __name((e) => {
    let r = ClassUtils.getParserAs(e, UserNftChatStylesMessageParser);
    if (r != null) {
      this._nftChatStyles = [...(r.chatStyleIds ?? [])];
      // patch 018-chat-style-menu-refresh
      this.events.dispatchEvent?.(new SessionDataToWidgetEvent(SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED));
      // end patch 018-chat-style-menu-refresh
    }
  }, "onNftChatStyles");
  onPurchasableChatStyles = __name((e) => {
    let r = ClassUtils.getParserAs(e, UserPurchasableChatStylesMessageParser);
    if (r != null) {
      this._purchasableChatStyles = [...(r.chatStyleIds ?? [])];
    }
  }, "onPurchasableChatStyles");
  onPurchasableChatStyleChanged = __name((e) => {
    let r = ClassUtils.getParserAs(e, UserPurchasableChatStyleChangedMessageParser);
    if (r == null) return;
    let t = r.styleId;
    if (!this._purchasableChatStyles.includes(t)) {
      this._purchasableChatStyles.push(t);
    }
    // patch 018-chat-style-menu-refresh
    this.events.dispatchEvent?.(new SessionDataToWidgetEvent(SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED));
    // end patch 018-chat-style-menu-refresh
  }, "onPurchasableChatStyleChanged");
  onUserNameChange = __name((e) => {
    let r = ClassUtils.getParserAs(e, UserNameChangedMessageParser);
    if (r != null) {
      if (r.webId === this._id) {
        this._name = r.newName;
      }
      this.events.dispatchEvent?.(new UserNameUpdateEvent(r.newName));
    }
  }, "onUserNameChange");
  onChangeUserNameResult = __name((e) => {
    let r = ClassUtils.getParserAs(e, ChangeUserNameResultMessageParser);
    if (r != null && r.resultCode === ChangeUserNameResultMessageEvent.NAME_OK) {
      this._name = r.name;
      this.updateDocumentTitle(this._name);
      this._nameChangeAllowed = false;
    }
  }, "onChangeUserNameResult");
  updateDocumentTitle(e) {
    if (typeof document > "u" || !this.propertyExists(HabboProperty.ENVIRONMENT_ID)) return;
    let r = this.getProperty(HabboProperty.ENVIRONMENT_ID);
    r = r.replace("pt", "br");
    r = r.replace("en", "com");
    document.title = `Habbo ${r.toUpperCase()} | ${e}`;
  }
  onMysteryBoxKeys = __name((e) => {
    let r = ClassUtils.getParserAs(e, MysteryBoxKeysMessageParser);
    if (r != null) {
      this._mysteryBoxColor = r.boxColor ?? "";
      this._mysteryKeyColor = r.keyColor ?? "";
      this.events.dispatchEvent?.(new MysteryBoxKeysUpdateEvent(this._mysteryBoxColor, this._mysteryKeyColor));
    }
  }, "onMysteryBoxKeys");
  onAccountPreferences = __name((e) => {
    let r = ClassUtils.getParserAs(e, AccountPreferencesParser);
    if (r != null) {
      this._isRoomCameraFollowDisabled = r.roomCameraFollowDisabled;
      this._uiFlags = r.uiFlags;
      this.events.dispatchEvent?.(new SessionDataPreferencesEvent(this._uiFlags));
    }
  }, "onAccountPreferences");
  onInClientLink = __name((e) => {
    let r = e.link;
    if (typeof r == "string" && r.length > 0) {
      this.context.createLinkEvent?.(r);
    }
  }, "onInClientLink");
  onEmailStatus = __name((e) => {
    let r = ClassUtils.getParserAs(e, EmailStatusParser);
    if (r != null) {
      this._isEmailVerified = r.isVerified;
    }
  }, "onEmailStatus");
  onAvailabilityStatus = __name((e) => {
    let r = ClassUtils.getParserAs(e, AvailabilityStatusMessageParser);
    if (r != null) {
      this._systemOpen = r.isOpen;
      this._systemShutDown = r.onShutDown;
      if (this._furnitureReady && !this._furniDataListenersNotified) {
        this.notifyFurniDataListeners();
      }
    }
  }, "onAvailabilityStatus");
  onPetRespectFailed = __name((e) => {
    this._petRespectLeft += 1;
  }, "onPetRespectFailed");
  onAccountSafetyLockStatusChanged = __name((e) => {
    let r = ClassUtils.getParserAs(e, AccountSafetyLockStatusChangeMessageParser);
    if (r != null) {
      this._accountSafetyLocked = r.status === AccountSafetyLockStatusChangeMessageParser.SAFETY_LOCK_STATUS_LOCKED;
    }
  }, "onAccountSafetyLockStatusChanged");
  onProductsReady(e) {
    this._productDataParser?.removeEventListener(ProductDataParser.READY, this.productsReadyListener);
    this._productsReady = true;
    for (let r of this._productDataListeners)
      if (!r.disposed) {
        r.productDataReady();
      }
    this._productDataListeners = [];
  }
  onRoomReady = __name((e) => {
    let r = ClassUtils.getParserAs(e, RoomReadyMessageParser);
    if (r != null && r != null) {
      HabboWebTools.roomVisited(r.roomId);
    }
  }, "onRoomReady");
  notifyFurniDataListeners() {
    this._furniDataListenersNotified = true;
    for (let e of this._furniDataListeners) e.furniDataReady();
  }
  setUIFlag(e, r) {
    if (r) {
      if ((this._uiFlags & e) !== 0) return;
      this._uiFlags |= e;
    } else {
      if ((this._uiFlags & e) === 0) return;
      this._uiFlags &= ~e;
    }
    this._communication?.connection.send(new SetUIFlagsMessageComposer(this._uiFlags));
  }
  confirmSpecialCommand(e, r, t) {
    let i = this._roomSessionManager?.getSession(e) ?? null;
    if (!(
      i == null ||
      this._windowManager == null ||
      (!i.isRoomOwner && !this.isAnyRoomController && i.roomControllerLevel < RoomControllerLevelEnum.ROOM_CONTROLLER)
    )) {
      this._windowManager.confirm("${generic.alert.title}", r, 0, (s, o) => {
        s.dispose();
        if (o.type === WindowEvent.WINDOW_EVENT_OK) {
          this.sendSpecialCommandMessage(t);
        }
      });
    }
  }
};
