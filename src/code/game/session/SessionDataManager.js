var SessionDataManager = class SessionDataManager extends Component {
  static {
    __name(this, "SessionDataManager");
  }
  static SETUP_WITHOUT_COMMUNICATION = 1;
  static _rc978e7f4efc8c2 = 3;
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
  _r7a7c367183ecf9 = new Map();
  _ra9a9dd6772375b = null;
  _r08df004ff3dba8 = null;
  _re3ec09798c2359 = { current: null };
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboWindowManager(),
        (windowManager) => {
          this._windowManager = windowManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communication) => {
          this._communication = communication;
        },
        (this.flags & SessionDataManager.SETUP_WITHOUT_COMMUNICATION) === 0,
      ),
      new ComponentDependency(new IIDHabboConfigurationManager(), null, true, [
        { type: FlashEvent.COMPLETE, callback: this.onConfigurationCompleted.bind(this) },
      ]),
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (localization) => {
          this._localization = localization;
        },
        true,
        [{ type: HabboLocalizationEventType.LANGUAGE_CHANGED, callback: this._r39afaf846fce13.bind(this) }],
      ),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (roomSessionManager) => {
          this._roomSessionManager = roomSessionManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboNotifications(),
        (notifications) => {
          this._notifications = notifications;
        },
        false,
      ),
    ]);
  }
  initComponent() {
    if (this._communication != null) {
      this._communication.addHabboConnectionMessageEvent(new UserRightsMessageEvent(this.onUserRights.bind(this)));
      this._communication.addHabboConnectionMessageEvent(new UserObjectEvent(this.onUserObject.bind(this)));
      this._communication.addHabboConnectionMessageEvent(new FigureUpdateEvent(this.onFigureUpdate.bind(this)));
      this._communication.addHabboConnectionMessageEvent(new UserChangeMessageEvent(this.onUserChange.bind(this)));
      this._communication.addHabboConnectionMessageEvent(
        new UserNameChangedMessageEvent(this.onUserNameChange.bind(this)),
      );
      this._communication.addHabboConnectionMessageEvent(
        new ChangeUserNameResultMessageEvent(this.onChangeUserNameResult.bind(this)),
      );
      this._communication.addHabboConnectionMessageEvent(
        new AvailabilityStatusMessageEvent(this.onAvailabilityStatus.bind(this)),
      );
      this._communication.addHabboConnectionMessageEvent(new PetRespectFailedEvent(this.onPetRespectFailed.bind(this)));
      this._communication.addHabboConnectionMessageEvent(new RoomReadyMessageEvent(this.onRoomReady.bind(this)));
      this._communication.addHabboConnectionMessageEvent(
        new AccountSafetyLockStatusChangeMessageEvent(this.onAccountSafetyLockStatusChanged.bind(this)),
      );
      this._communication.addHabboConnectionMessageEvent(
        new MysteryBoxKeysMessageEvent(this.onMysteryBoxKeys.bind(this)),
      );
      this._communication.addHabboConnectionMessageEvent(
        new NoobnessLevelMessageEvent(this.onNoobnessLevelEvent.bind(this)),
      );
      this._communication.addHabboConnectionMessageEvent(new InClientLinkMessageEvent(this.onInClientLink.bind(this)));
      this._communication.addHabboConnectionMessageEvent(
        new AccountPreferencesEvent(this.onAccountPreferences.bind(this)),
      );
      this._communication.addHabboConnectionMessageEvent(new EmailStatusResultEvent(this.onEmailStatus.bind(this)));
      this._communication.addHabboConnectionMessageEvent(
        new UserNftChatStylesMessageEvent(this.onNftChatStyles.bind(this)),
      );
      this._communication.addHabboConnectionMessageEvent(
        new UserPurchasableChatStylesMessageEvent(this.onPurchasableChatStyles.bind(this)),
      );
      this._communication.addHabboConnectionMessageEvent(
        new UserPurchasableChatStyleChangedMessageEvent(this.onPurchasableChatStyleChanged.bind(this)),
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
      this._ra9a9dd6772375b?.controller.abort();
      this._ra9a9dd6772375b = null;
      this._r7a7c367183ecf9.clear();
      this._re3ec09798c2359.current = null;
      this._re3ec09798c2359.language = void 0;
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
  set newFurniDataHash(newFurniDataHash) {
    this._newFurniDataHash = newFurniDataHash;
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
  _r45bfdf35620222 = 0;
  get keyboardLayout() {
    return this._r45bfdf35620222;
  }
  set keyboardLayout(r45bfdf35620222) {
    if (r45bfdf35620222 !== this._r45bfdf35620222) {
      this._r45bfdf35620222 = r45bfdf35620222;
      this.events.dispatchEvent?.(new SessionDataPreferencesEvent(this._uiFlags));
    }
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
  setRoomCameraFollowDisabled(isRoomCameraFollowDisabled) {
    this._isRoomCameraFollowDisabled = isRoomCameraFollowDisabled;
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
  getFurniIconImage(e, t, r) {
    return this._furniIconImageManager?.getFurniIconImage(e, t, r) ?? null;
  }
  getFurniIconImageAssetName(e, t, r) {
    return this._furniIconImageManager?.getFurniIconImageAssetName(e, t, r) ?? null;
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
    return this._floorItems.getValues().filter((t) => t.category === e);
  }
  getWallItemData(e) {
    return this._wallItems.getValue(e) ?? null;
  }
  getFloorItemDataByName(e, t = 0) {
    let r = this._floorItemIds.getValue(e)?.[t];
    return r != null ? this.getFloorItemData(r) : null;
  }
  getWallItemDataByName(e, t = 0) {
    let r = this._wallItemIds.getValue(e)?.[t];
    return r != null ? this.getWallItemData(r) : null;
  }
  getAllFloorItemDatas() {
    return this._floorItems.getValues();
  }
  getAllWallItemDatas() {
    return this._wallItems.getValues();
  }
  openHabboHomePage(e, t) {
    if (!this.propertyExists("link.format.userpage")) return;
    let r = this.getProperty("link.format.userpage");
    r = r.replace("%ID%", String(e));
    r = r.replace("%username%", t);
    HabboWebTools.navigateToURL(r, "habboMain");
  }
  pickAllFurniture(e) {
    this.confirmSpecialCommand(e, "${room.confirm.pick_all}", ":pickall");
  }
  resetScores(e) {
    this.confirmSpecialCommand(e, "${room.confirm.resetscores}", ":resetscores");
  }
  ejectAllFurniture(e, t) {
    this.confirmSpecialCommand(e, "${room.confirm.eject_all}", t);
  }
  ejectPets(e) {
    let session = this._roomSessionManager?.getSession(e) ?? null;
    if (session != null && (session.isRoomOwner || this.isAnyRoomController)) {
      this.sendSpecialCommandMessage(":ejectpets");
    }
  }
  loadProductData(unknownIHabboSessionProduct1 = null) {
    return this._productsReady
      ? true
      : (unknownIHabboSessionProduct1 != null &&
          !this._productDataListeners.includes(unknownIHabboSessionProduct1) &&
          this._productDataListeners.push(unknownIHabboSessionProduct1),
        false);
  }
  getFurniData(unknownIHabboSessionFurniture1) {
    return this._floorItems.length === 0
      ? (this._furniDataListeners.includes(unknownIHabboSessionFurniture1) ||
          this._furniDataListeners.push(unknownIHabboSessionFurniture1),
        null)
      : this._floorItems.getValues().concat(this._wallItems.getValues());
  }
  addProductsReadyEventListener(unknownIHabboSessionProduct1) {
    if (this._productsReady) {
      unknownIHabboSessionProduct1.productDataReady();
      return;
    }
    if (!this._productDataListeners.includes(unknownIHabboSessionProduct1)) {
      this._productDataListeners.push(unknownIHabboSessionProduct1);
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
  removeFurniDataListener(unknownIHabboSessionFurniture1) {
    let index = this._furniDataListeners.indexOf(unknownIHabboSessionFurniture1);
    if (index >= 0) {
      this._furniDataListeners.splice(index, 1);
    }
  }
  hasNftChatStyle(nftChatStyle) {
    return this._nftChatStyles.includes(nftChatStyle);
  }
  hasPurchasableChatStyle(purchasableChatStyle) {
    return this._purchasableChatStyles.includes(purchasableChatStyle);
  }
  getXmlWindow(e) {
    try {
      let assetByName = this.assets.getAssetByName(e);
      return this._windowManager?.buildFromXML(xmlFactory(String(assetByName?.content ?? ""))) ?? null;
    } catch {
      return null;
    }
  }
  send(messageComposer) {
    this._communication?.connection.send(messageComposer);
  }
  onConfigurationCompleted(event) {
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
    if (this._focusListenersAdded || typeof window > "u") return;
    let e = this.onClientFocusLost.bind(this);
    let t = this.onClientFocusGained.bind(this);
    let r = this.onDocumentVisibilityChange.bind(this);
    let events = this.context.events;
    let s = __name(() => {
      if (this._focusLost) {
        this.send(new ClientFocusLostMessageComposer());
      }
    }, "_i813461a0b59dc2");
    events?.addEventListener?.(HabboCommunicationEvent.HANDSHAKED, s);
    window.addEventListener("blur", e);
    window.addEventListener("focus", t);
    globalThis.document?.addEventListener("visibilitychange", r);
    this._focusListenersAdded = () => {
      events?.removeEventListener?.(HabboCommunicationEvent.HANDSHAKED, s);
      window.removeEventListener("blur", e);
      window.removeEventListener("focus", t);
      globalThis.document?.removeEventListener("visibilitychange", r);
    };
    if (globalThis.document?.visibilityState === "hidden") {
      this.onClientFocusLost();
    }
  }
  removeFocusListeners() {
    this._focusListenersAdded?.();
    this._focusListenersAdded = void 0;
  }
  onClientFocusLost() {
    if (!this._focusLost) {
      this._focusLost = true;
      this.send(new ClientFocusLostMessageComposer());
    }
  }
  onClientFocusGained() {
    if (this._focusLost) {
      this._focusLost = false;
      this.send(new ClientFocusGainedMessageComposer());
    }
  }
  onDocumentVisibilityChange() {
    if (document.visibilityState === "hidden") {
      this.onClientFocusLost();
      return;
    }
    this.onClientFocusGained();
  }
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
      this._re3ec09798c2359,
    );
    this._pendingFurnitureDataParser.addEventListener(FurnitureDataParser.READY, this.furnitureReadyListener);
    let t = this.resolveFurniDataUrl();
    if (t.length > 0) {
      this._pendingFurnitureDataParser.loadData(t);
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
    let gameDataResources = this._localization?.getGameDataResources() ?? null;
    let furniDataUrl = gameDataResources?.getFurniDataUrl() ?? "";
    let newFurniDataHash = this._newFurniDataHash ?? gameDataResources?.getFurniDataHash() ?? "";
    return furniDataUrl.length > 0 && newFurniDataHash.length > 0
      ? `${furniDataUrl}/${newFurniDataHash}`
      : this.getProperty("furnidata.load.url");
  }
  resolveProductDataUrl() {
    let gameDataResources = this._localization?.getGameDataResources() ?? null;
    let productDataUrl = gameDataResources?.getProductDataUrl() ?? "";
    let productDataHash = gameDataResources?.getProductDataHash() ?? "";
    return productDataUrl.length > 0 && productDataHash.length > 0
      ? `${productDataUrl}/${productDataHash}`
      : this.getProperty("productdata.load.url");
  }
  get furnitureReadyListener() {
    this._furnitureReadyListener ??= (event) => this.onFurnitureReady(event);
    return this._furnitureReadyListener;
  }
  get productsReadyListener() {
    this._productsReadyListener ??= (event) => this.onProductsReady(event);
    return this._productsReadyListener;
  }
  onFurnitureReady(event) {
    this._pendingFurnitureDataParser?.removeEventListener(FurnitureDataParser.READY, this.furnitureReadyListener);
    this._furnitureDataParser?.dispose();
    this._furnitureDataParser = this._pendingFurnitureDataParser;
    this._pendingFurnitureDataParser = null;
    this._furnitureReady = true;
    if (this._re3ec09798c2359.current != null) {
      this.events.dispatchEvent?.(new SessionDataEvent(SessionDataEvent._rdafd2ce947d42d));
    }
    if (!this._furniDataListenersNotified) {
      this.notifyFurniDataListeners();
    }
  }
  _r39afaf846fce13() {
    let e = this._localization?._r199f2e8da05a52();
    let languageCode = this._localization?.getActiveLocalizationDefinition()?.languageCode;
    let r = e == null ? null : `${languageCode}/${e.getExternalTextsUrl()}/${e.getExternalTextsHash()}`;
    let a = r !== this._r08df004ff3dba8;
    this._r08df004ff3dba8 = r;
    let s = this._rdc644d135e5082();
    if (a && !s) {
      this.events.dispatchEvent?.(new SessionDataEvent(SessionDataEvent._rff375bf51cf176));
    }
  }
  _rdc644d135e5082() {
    let localization = this._localization;
    let t = localization?._r199f2e8da05a52();
    let furniDataUrl = t?.getFurniDataUrl() ?? "";
    let furniDataHash = t?.getFurniDataHash() ?? "";
    let newFurniDataHash = this._newFurniDataHash ?? localization?.getGameDataResources()?.getFurniDataHash();
    let o =
      furniDataUrl && furniDataHash && furniDataHash !== newFurniDataHash ? `${furniDataUrl}/${furniDataHash}` : null;
    if (o === this._ra9a9dd6772375b?.url) return false;
    this._ra9a9dd6772375b?.controller.abort();
    this._ra9a9dd6772375b = null;
    if (o == null) {
      let f =
        furniDataHash && furniDataHash === newFurniDataHash
          ? localization?.getActiveLocalizationDefinition()?.languageCode
          : void 0;
      return this._r08e88f0800219d(null, f);
    }
    let d = this._r7a7c367183ecf9.get(o);
    if (d != null) {
      this._r7a7c367183ecf9.delete(o);
      this._r7a7c367183ecf9.set(o, d);
      return this._r08e88f0800219d(d);
    }
    let c = { url: o, controller: new AbortController() };
    this._ra9a9dd6772375b = c;
    loadFurnitureNameTranslations(o, c.controller.signal).then(
      (f) => {
        if (this._ra9a9dd6772375b === c) {
          this._ra9a9dd6772375b = null;
          this._r7a7c367183ecf9.set(o, f);
          if (this._r7a7c367183ecf9.size > SessionDataManager._rc978e7f4efc8c2) {
            let e = this._r7a7c367183ecf9.keys().next();
            if (!e.done) {
              this._r7a7c367183ecf9.delete(e.value);
            }
          }
          this._r08e88f0800219d(f);
        }
      },
      () => {
        if (this._ra9a9dd6772375b === c) {
          this._ra9a9dd6772375b = null;
          this._r08e88f0800219d(null);
        }
      },
    );
    return false;
  }
  _r08e88f0800219d(e, t = e == null ? void 0 : this._localization?.getActiveLocalizationDefinition()?.languageCode) {
    let re3ec09798c2359 = this._re3ec09798c2359;
    let current = re3ec09798c2359.current;
    let s = (re3ec09798c2359.language === "tr") != (t === "tr");
    re3ec09798c2359.current = e;
    re3ec09798c2359.language = t;
    let o = s;
    if (current !== e) {
      let d = this._ra75ee4030e2cfc(this._floorItems, "roomItem", current?.floor);
      let c = this._ra75ee4030e2cfc(this._wallItems, "wallItem", current?.wall);
      o ||= d || c;
    }
    if (o) {
      this.events.dispatchEvent?.(new SessionDataEvent(SessionDataEvent._rdafd2ce947d42d));
    }
    return o;
  }
  _ra75ee4030e2cfc(e, t, r) {
    let a = false;
    for (let s of e.getValues()) {
      let o = r?.get(s.fullName);
      let d = o ?? s._r7a595823f57f08;
      let localizedName = s.localizedName;
      if (localizedName !== d) {
        this._localization?.updateLocalization(`${t}.name.${s.id}`, localizedName);
        a = true;
      }
      a ||= (o == null) != (s._r3852e66cb6df46 == null);
    }
    return a;
  }
  onUserRights(messageEvent) {
    let t = messageEvent;
    this._clubLevel = t.clubLevel !== HabboClubLevelEnum.NO_CLUB ? HabboClubLevelEnum.VIP : HabboClubLevelEnum.NO_CLUB;
    this._securityLevel = t.securityLevel;
    this._topSecurityLevel = Math.max(this._topSecurityLevel, t.securityLevel);
    this._isAmbassador = t.isAmbassador;
  }
  onNoobnessLevelEvent(noobnessLevelMessageEvent) {
    this._noobnessLevel = noobnessLevelMessageEvent.noobnessLevel;
    if (this._noobnessLevel !== NoobnessLevelEnum.OLD_IDENTITY) {
      this.context.configuration?.setProperty("new.identity", "1");
    }
  }
  onUserObject(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, UserObjectMessageParser);
    if (t != null) {
      this._id = t.id;
      this._name = t.name;
      this._respectTotal = t.respectTotal;
      this._respectLeft = t.respectLeft;
      this._respectReplenishesLeft = t.respectReplenishesLeft;
      this._maxRespectPerDay = t.maxRespectPerDay;
      this._petRespectLeft = t.petRespectLeft;
      this._figure = t.figure;
      this._gender = t.sex;
      this._realName = t.realName;
      this._nameChangeAllowed = t.nameChangeAllowed;
      this._accountSafetyLocked = t.accountSafetyLocked;
      this.updateDocumentTitle(this._name);
    }
  }
  onUserChange(messageEvent) {
    let t = messageEvent;
    if (t.id === -1) {
      this._figure = t.figure;
      this._gender = t.sex;
    }
  }
  onFigureUpdate(messageEvent) {
    let t = messageEvent;
    this._figure = t.figure;
    this._gender = t.gender;
    HabboWebTools.updateFigure(this._figure);
  }
  onNftChatStyles(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, UserNftChatStylesMessageParser);
    if (t != null) {
      this._nftChatStyles = [...(t.chatStyleIds ?? [])];
      // patch 018-chat-style-menu-refresh
      this.events.dispatchEvent?.(new SessionDataToWidgetEvent(SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED));
      // end patch 018-chat-style-menu-refresh
    }
  }
  onPurchasableChatStyles(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, UserPurchasableChatStylesMessageParser);
    if (t != null) {
      this._purchasableChatStyles = [...(t.chatStyleIds ?? [])];
    }
  }
  onPurchasableChatStyleChanged(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, UserPurchasableChatStyleChangedMessageParser);
    if (t == null) return;
    let styleId = t.styleId;
    if (!this._purchasableChatStyles.includes(styleId)) {
      this._purchasableChatStyles.push(styleId);
    }
    // patch 018-chat-style-menu-refresh
    this.events.dispatchEvent?.(new SessionDataToWidgetEvent(SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED));
    // end patch 018-chat-style-menu-refresh
  }
  onUserNameChange(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, UserNameChangedMessageParser);
    if (t != null) {
      if (t.webId === this._id) {
        this._name = t.newName;
      }
      this.events.dispatchEvent?.(new UserNameUpdateEvent(t.newName));
    }
  }
  onChangeUserNameResult(changeUserNameResultMessageEvent) {
    let t = ClassUtils.getParserAs(changeUserNameResultMessageEvent, ChangeUserNameResultMessageParser);
    if (t != null && t.resultCode === ChangeUserNameResultMessageEvent.NAME_OK) {
      this._name = t.name;
      this.updateDocumentTitle(this._name);
      this._nameChangeAllowed = false;
    }
  }
  updateDocumentTitle(e) {
    if (typeof document > "u" || !this.propertyExists(HabboProperty.ENVIRONMENT_ID)) return;
    let t = this.getProperty(HabboProperty.ENVIRONMENT_ID);
    t = t.replace("pt", "br");
    t = t.replace("en", "com");
    document.title = `Habbo ${t.toUpperCase()} | ${e}`;
  }
  onMysteryBoxKeys(mysteryBoxKeysMessageEvent) {
    let t = ClassUtils.getParserAs(mysteryBoxKeysMessageEvent, MysteryBoxKeysMessageParser);
    if (t != null) {
      this._mysteryBoxColor = t.boxColor ?? "";
      this._mysteryKeyColor = t.keyColor ?? "";
      this.events.dispatchEvent?.(new MysteryBoxKeysUpdateEvent(this._mysteryBoxColor, this._mysteryKeyColor));
    }
  }
  onAccountPreferences(accountPreferencesEvent) {
    let t = ClassUtils.getParserAs(accountPreferencesEvent, AccountPreferencesParser);
    if (t != null) {
      this._isRoomCameraFollowDisabled = t.roomCameraFollowDisabled;
      this._r45bfdf35620222 = t.keyboardLayout;
      this._uiFlags = t.uiFlags;
      this.events.dispatchEvent?.(new SessionDataPreferencesEvent(this._uiFlags));
    }
  }
  onInClientLink(inClientLinkMessageEvent) {
    let link = inClientLinkMessageEvent.link;
    if (typeof link == "string" && link.length > 0) {
      this.context.createLinkEvent?.(link);
    }
  }
  onEmailStatus(emailStatusResultEvent) {
    let t = ClassUtils.getParserAs(emailStatusResultEvent, EmailStatusParser);
    if (t != null) {
      this._isEmailVerified = t.isVerified;
    }
  }
  onAvailabilityStatus(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, AvailabilityStatusMessageParser);
    if (t != null) {
      this._systemOpen = t.isOpen;
      this._systemShutDown = t.onShutDown;
      if (this._furnitureReady && !this._furniDataListenersNotified) {
        this.notifyFurniDataListeners();
      }
    }
  }
  onPetRespectFailed(petRespectFailedEvent) {
    this._petRespectLeft += 1;
  }
  onAccountSafetyLockStatusChanged(accountSafetyLockStatusChangeMessageEvent) {
    let t = ClassUtils.getParserAs(
      accountSafetyLockStatusChangeMessageEvent,
      AccountSafetyLockStatusChangeMessageParser,
    );
    if (t != null) {
      this._accountSafetyLocked = t.status === AccountSafetyLockStatusChangeMessageParser.SAFETY_LOCK_STATUS_LOCKED;
    }
  }
  onProductsReady(event) {
    this._productDataParser?.removeEventListener(ProductDataParser.READY, this.productsReadyListener);
    this._productsReady = true;
    for (let t of this._productDataListeners)
      if (!t.disposed) {
        t.productDataReady();
      }
    this._productDataListeners = [];
  }
  onRoomReady(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, RoomReadyMessageParser);
    if (t != null && t != null) {
      HabboWebTools.roomVisited(t.roomId);
    }
  }
  notifyFurniDataListeners() {
    this._furniDataListenersNotified = true;
    for (let e of this._furniDataListeners) e.furniDataReady();
  }
  setUIFlag(e, t) {
    if (t) {
      if ((this._uiFlags & e) !== 0) return;
      this._uiFlags |= e;
    } else {
      if ((this._uiFlags & e) === 0) return;
      this._uiFlags &= ~e;
    }
    this._communication?.connection.send(new SetUIFlagsMessageComposer(this._uiFlags));
  }
  confirmSpecialCommand(e, t, r) {
    let session = this._roomSessionManager?.getSession(e) ?? null;
    if (!(
      session == null ||
      this._windowManager == null ||
      (!session.isRoomOwner &&
        !this.isAnyRoomController &&
        session.roomControllerLevel < RoomControllerLevelEnum.ROOM_CONTROLLER)
    )) {
      this._windowManager.confirm("${generic.alert.title}", t, 0, (s, o) => {
        s.dispose();
        if (o.type === WindowEvent.WINDOW_EVENT_OK) {
          this.sendSpecialCommandMessage(r);
        }
      });
    }
  }
};
