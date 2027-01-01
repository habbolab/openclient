var SessionDataManager = class SessionDataManager extends Component {
  static {
    __name(this, "SessionDataManager");
  }
  static SETUP_WITHOUT_COMMUNICATION = 1;
  static MAX_CACHED_FURNI_NAME_TRANSLATIONS = 3;
  _picnicClock = null;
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
  _furniNameTranslationCache = new Map();
  _pendingFurniNameLoad = null;
  _externalTextsKey = null;
  _furniNameTranslationState = { current: null };
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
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
        [{ type: HabboLocalizationEventType.LANGUAGE_CHANGED, callback: this.onLanguageChanged.bind(this) }],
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
      ErrorReportStorage._rfd62035cc7c4f4 = 0;
      this._picnicClock?.dispose();
      this._picnicClock = null;
      this.removeFocusListeners();
      this._pendingFurniNameLoad?.controller.abort();
      this._pendingFurniNameLoad = null;
      this._furniNameTranslationCache.clear();
      this._furniNameTranslationState.current = null;
      this._furniNameTranslationState.language = void 0;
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
  get picnicTime() {
    return this._picnicClock?.now() ?? null;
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
  _keyboardLayout = 0;
  get keyboardLayout() {
    return this._keyboardLayout;
  }
  set keyboardLayout(keyboardLayout) {
    if (keyboardLayout !== this._keyboardLayout) {
      this._keyboardLayout = keyboardLayout;
      this.events.dispatchEvent?.(new SessionDataPreferencesEvent(this._uiFlags));
    }
  }
  get uiFlags() {
    return this._uiFlags;
  }
  get notifications() {
    return this._notifications;
  }
  hasSecurity(securityLevel) {
    return this._securityLevel >= securityLevel;
  }
  setRoomCameraFollowDisabled(isRoomCameraFollowDisabled) {
    this._isRoomCameraFollowDisabled = isRoomCameraFollowDisabled;
  }
  setFriendBarState(isOpen) {
    this.setUIFlag(UiFlagsEnum.FRIEND_BAR_OPEN, isOpen);
  }
  setRoomToolsState(isOpen) {
    this.setUIFlag(UiFlagsEnum.ROOM_TOOLS_OPEN, isOpen);
  }
  setWiredUIWarningIgnored(ignored) {
    this.setUIFlag(UiFlagsEnum.WIRED_UI_WARNING_IGNORED, ignored);
  }
  refreshFurniData() {
    this._floorItems = new HabboMap();
    this._wallItems = new HabboMap();
    this._floorItemIds = new HabboMap();
    this._wallItemIds = new HabboMap();
    this.initFurnitureData(false);
  }
  getBadgeImage(badgeCode) {
    return this._badgeImageManager?.getBadgeImage(badgeCode) ?? null;
  }
  getBadgeSmallImage(badgeCode) {
    return this._badgeImageManager?.getSmallBadgeImage(badgeCode) ?? null;
  }
  getBadgeImageAssetName(badgeCode) {
    return this._badgeImageManager?.getBadgeImageAssetName(badgeCode) ?? null;
  }
  getBadgeImageSmallAssetName(badgeCode) {
    return this._badgeImageManager?.getSmallScaleBadgeAssetName(badgeCode) ?? null;
  }
  requestBadgeImage(badgeCode) {
    return this._badgeImageManager?.getBadgeImage(badgeCode, BadgeImageManager.TYPE_NORMAL, false) ?? null;
  }
  getBadgeImageWithInfo(badgeCode) {
    return (
      this._badgeImageManager?.getBadgeImageWithInfo(badgeCode) ?? new BadgeInfo(new BitmapData(1, 1, true, 0), true)
    );
  }
  getGroupBadgeId(groupId) {
    return this._groupInfoManager?.getBadgeId(groupId) ?? "";
  }
  getGroupBadgeImage(badgeCode) {
    return this._badgeImageManager?.getBadgeImage(badgeCode, BadgeImageManager.TYPE_GROUP) ?? null;
  }
  getGroupBadgeSmallImage(badgeCode) {
    return this._badgeImageManager?.getSmallBadgeImage(badgeCode, BadgeImageManager.TYPE_GROUP) ?? null;
  }
  getGroupBadgeAssetName(badgeCode) {
    return this._badgeImageManager?.getBadgeImageAssetName(badgeCode, BadgeImageManager.TYPE_GROUP) ?? null;
  }
  getGroupBadgeSmallAssetName(badgeCode) {
    return this._badgeImageManager?.getSmallScaleBadgeAssetName(badgeCode, BadgeImageManager.TYPE_GROUP) ?? null;
  }
  getFurniIconImage(isWallItem, typeId, extra) {
    return this._furniIconImageManager?.getFurniIconImage(isWallItem, typeId, extra) ?? null;
  }
  getFurniIconImageAssetName(isWallItem, typeId, extra) {
    return this._furniIconImageManager?.getFurniIconImageAssetName(isWallItem, typeId, extra) ?? null;
  }
  isAccountSafetyLocked() {
    return this._accountSafetyLocked;
  }
  isIgnored(userId) {
    return this._ignoredUsersManager?.isIgnored(userId) ?? false;
  }
  ignoreUser(userId) {
    this._ignoredUsersManager?.ignoreUser(userId);
  }
  unignoreUser(userId) {
    this._ignoredUsersManager?.unignoreUser(userId);
  }
  isBlocked(userId) {
    return this._blockedUsersManager?.isBlocked(userId) ?? false;
  }
  blockUser(userId) {
    this._blockedUsersManager?.blockUser(userId);
  }
  unblockUser(userId) {
    this._blockedUsersManager?.unblockUser(userId);
  }
  giveRespect(userId) {
    if (userId >= 0 && this._respectLeft > 0) {
      this.send(new RespectUserMessageComposer(userId));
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
  givePetRespect(petId) {
    if (petId >= 0 && this._petRespectLeft > 0) {
      this.send(new RespectPetMessageComposer(petId));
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
  claimReward(rewardCategory) {
    this.send(new IncomeRewardClaimMessageComposer(rewardCategory));
  }
  getProductData(productCode) {
    if (!this._productsReady) {
      this.loadProductData();
    }
    return this._products[productCode] ?? null;
  }
  getFloorItemData(typeId) {
    return this._floorItems.getValue(typeId) ?? null;
  }
  getFloorItemsDataByCategory(category) {
    return this._floorItems.getValues().filter((itemData) => itemData.category === category);
  }
  getWallItemData(typeId) {
    return this._wallItems.getValue(typeId) ?? null;
  }
  getFloorItemDataByName(name, index = 0) {
    let typeId = this._floorItemIds.getValue(name)?.[index];
    return typeId != null ? this.getFloorItemData(typeId) : null;
  }
  getWallItemDataByName(name, index = 0) {
    let typeId = this._wallItemIds.getValue(name)?.[index];
    return typeId != null ? this.getWallItemData(typeId) : null;
  }
  getAllFloorItemDatas() {
    return this._floorItems.getValues();
  }
  getAllWallItemDatas() {
    return this._wallItems.getValues();
  }
  openHabboHomePage(userId, username) {
    if (!this.propertyExists("link.format.userpage")) return;
    let homePageUrl = this.getProperty("link.format.userpage");
    homePageUrl = homePageUrl.replace("%ID%", String(userId));
    homePageUrl = homePageUrl.replace("%username%", username);
    HabboWebTools.navigateToURL(homePageUrl, "habboMain");
  }
  pickAllFurniture(roomId) {
    this.confirmSpecialCommand(roomId, "${room.confirm.pick_all}", ":pickall");
  }
  resetScores(roomId) {
    this.confirmSpecialCommand(roomId, "${room.confirm.resetscores}", ":resetscores");
  }
  ejectAllFurniture(roomId, command) {
    this.confirmSpecialCommand(roomId, "${room.confirm.eject_all}", command);
  }
  ejectPets(roomId) {
    let session = this._roomSessionManager?.getSession(roomId) ?? null;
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
  isPerkAllowed(perkCode) {
    return this._perkManager?.isPerkAllowed(perkCode) ?? false;
  }
  getPerkErrorMessage(perkCode) {
    return this._perkManager?.getPerkErrorMessage(perkCode) ?? "";
  }
  sendSpecialCommandMessage(command) {
    this.send(new ChatMessageComposer(command));
  }
  pickAllBuilderFurniture(roomId) {
    this.confirmSpecialCommand(roomId, "${room.confirm.pick_all_bc}", ":pickallbc");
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
  getXmlWindow(assetName) {
    try {
      let asset = this.assets.getAssetByName(assetName);
      return this._windowManager?.buildFromXML(xmlFactory(String(asset?.content ?? ""))) ?? null;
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
    let focusLostListener = this.onClientFocusLost.bind(this);
    let focusGainedListener = this.onClientFocusGained.bind(this);
    let visibilityChangeListener = this.onDocumentVisibilityChange.bind(this);
    let events = this.context.events;
    let handshakedListener = __name(() => {
      this._picnicClock?.dispose();
      this._picnicClock = null;
      if (this._focusLost) {
        this.send(new ClientFocusLostMessageComposer());
      }
    }, "onHandshaked");
    events?.addEventListener?.(HabboCommunicationEvent.HANDSHAKED, handshakedListener);
    window.addEventListener("blur", focusLostListener);
    window.addEventListener("focus", focusGainedListener);
    globalThis.document?.addEventListener("visibilitychange", visibilityChangeListener);
    this._focusListenersAdded = () => {
      events?.removeEventListener?.(HabboCommunicationEvent.HANDSHAKED, handshakedListener);
      window.removeEventListener("blur", focusLostListener);
      window.removeEventListener("focus", focusGainedListener);
      globalThis.document?.removeEventListener("visibilitychange", visibilityChangeListener);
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
      this._picnicClock?.resume();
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
  initFurnitureData(critical = true) {
    this._pendingFurnitureDataParser?.dispose();
    this._pendingFurnitureDataParser = new FurnitureDataParser(
      this._floorItems,
      this._wallItems,
      this._floorItemIds,
      this._wallItemIds,
      this._localization,
      critical,
      this.getBoolean("furni.descriptions.enabled"),
      this._furniNameTranslationState,
    );
    this._pendingFurnitureDataParser.addEventListener(FurnitureDataParser.READY, this.furnitureReadyListener);
    let furniDataUrl = this.resolveFurniDataUrl();
    if (furniDataUrl.length > 0) {
      this._pendingFurnitureDataParser.loadData(furniDataUrl);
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
    if (this._furniNameTranslationState.current != null) {
      this.events.dispatchEvent?.(new SessionDataEvent(SessionDataEvent.FURNITURE_NAMES_CHANGED));
    }
    if (!this._furniDataListenersNotified) {
      this.notifyFurniDataListeners();
    }
  }
  onLanguageChanged() {
    let resources = this._localization?.getActiveGameDataResources();
    let languageCode = this._localization?.getActiveLocalizationDefinition()?.languageCode;
    let externalTextsKey =
      resources == null
        ? null
        : `${languageCode}/${resources.getExternalTextsUrl()}/${resources.getExternalTextsHash()}`;
    let changed = externalTextsKey !== this._externalTextsKey;
    this._externalTextsKey = externalTextsKey;
    let furniNamesUpdated = this.updateFurniNameTranslations();
    if (changed && !furniNamesUpdated) {
      this.events.dispatchEvent?.(new SessionDataEvent(SessionDataEvent.POSTER_LOCALIZATIONS_LOADED));
    }
  }
  updateFurniNameTranslations() {
    let localization = this._localization;
    let resources = localization?.getActiveGameDataResources();
    let furniDataUrl = resources?.getFurniDataUrl() ?? "";
    let furniDataHash = resources?.getFurniDataHash() ?? "";
    let newFurniDataHash = this._newFurniDataHash ?? localization?.getGameDataResources()?.getFurniDataHash();
    let furniNamesKey =
      furniDataUrl && furniDataHash && furniDataHash !== newFurniDataHash ? `${furniDataUrl}/${furniDataHash}` : null;
    if (furniNamesKey === this._pendingFurniNameLoad?.url) return false;
    this._pendingFurniNameLoad?.controller.abort();
    this._pendingFurniNameLoad = null;
    if (furniNamesKey == null) {
      let languageCode =
        furniDataHash && furniDataHash === newFurniDataHash
          ? localization?.getActiveLocalizationDefinition()?.languageCode
          : void 0;
      return this.applyFurniNameTranslations(null, languageCode);
    }
    let cachedTranslations = this._furniNameTranslationCache.get(furniNamesKey);
    if (cachedTranslations != null) {
      this._furniNameTranslationCache.delete(furniNamesKey);
      this._furniNameTranslationCache.set(furniNamesKey, cachedTranslations);
      return this.applyFurniNameTranslations(cachedTranslations);
    }
    let pendingLoad = { url: furniNamesKey, controller: new AbortController() };
    this._pendingFurniNameLoad = pendingLoad;
    loadFurnitureNameTranslations(furniNamesKey, pendingLoad.controller.signal).then(
      (translations) => {
        if (this._pendingFurniNameLoad === pendingLoad) {
          this._pendingFurniNameLoad = null;
          this._furniNameTranslationCache.set(furniNamesKey, translations);
          if (this._furniNameTranslationCache.size > SessionDataManager.MAX_CACHED_FURNI_NAME_TRANSLATIONS) {
            let oldest = this._furniNameTranslationCache.keys().next();
            if (!oldest.done) {
              this._furniNameTranslationCache.delete(oldest.value);
            }
          }
          this.applyFurniNameTranslations(translations);
        }
      },
      () => {
        if (this._pendingFurniNameLoad === pendingLoad) {
          this._pendingFurniNameLoad = null;
          this.applyFurniNameTranslations(null);
        }
      },
    );
    return false;
  }
  applyFurniNameTranslations(
    translations,
    languageCode = translations == null ? void 0 : this._localization?.getActiveLocalizationDefinition()?.languageCode,
  ) {
    let furniNameTranslationState = this._furniNameTranslationState;
    let current = furniNameTranslationState.current;
    let turkishChanged = (furniNameTranslationState.language === "tr") != (languageCode === "tr");
    furniNameTranslationState.current = translations;
    furniNameTranslationState.language = languageCode;
    let changed = turkishChanged;
    if (current !== translations) {
      let floorChanged = this.updateItemLocalizations(this._floorItems, "roomItem", current?.floor);
      let wallChanged = this.updateItemLocalizations(this._wallItems, "wallItem", current?.wall);
      changed ||= floorChanged || wallChanged;
    }
    if (changed) {
      this.events.dispatchEvent?.(new SessionDataEvent(SessionDataEvent.FURNITURE_NAMES_CHANGED));
    }
    return changed;
  }
  updateItemLocalizations(items, keyPrefix, translations) {
    let changed = false;
    for (let item of items.getValues()) {
      let translatedName = translations?.get(item.fullName);
      let expectedName = translatedName ?? item.defaultLocalizedName;
      let localizedName = item.localizedName;
      if (localizedName !== expectedName) {
        this._localization?.updateLocalization(`${keyPrefix}.name.${item.id}`, localizedName);
        changed = true;
      }
      changed ||= (translatedName == null) != (item.localizedNameTranslation == null);
    }
    return changed;
  }
  onUserRights(messageEvent) {
    let userRightsEvent = messageEvent;
    this._clubLevel =
      userRightsEvent.clubLevel !== HabboClubLevelEnum.NO_CLUB ? HabboClubLevelEnum.VIP : HabboClubLevelEnum.NO_CLUB;
    this._securityLevel = userRightsEvent.securityLevel;
    this._topSecurityLevel = Math.max(this._topSecurityLevel, userRightsEvent.securityLevel);
    this._isAmbassador = userRightsEvent.isAmbassador;
  }
  onNoobnessLevelEvent(noobnessLevelMessageEvent) {
    this._noobnessLevel = noobnessLevelMessageEvent.noobnessLevel;
    if (this._noobnessLevel !== NoobnessLevelEnum.OLD_IDENTITY) {
      this.context.configuration?.setProperty("new.identity", "1");
    }
  }
  onUserObject(messageEvent) {
    let userObjectParser = ClassUtils.getParserAs(messageEvent, UserObjectMessageParser);
    if (userObjectParser != null) {
      this._id = userObjectParser.id;
      ErrorReportStorage._rfd62035cc7c4f4 = this._id;
      if (
        !this._picnicClock &&
        this._communication &&
        getPicnicRoomId(this.getProperty(HabboProperty.ENVIRONMENT_ID))
      ) {
        this._picnicClock = new PicnicClock(this._communication);
      }
      this._name = userObjectParser.name;
      this._respectTotal = userObjectParser.respectTotal;
      this._respectLeft = userObjectParser.respectLeft;
      this._respectReplenishesLeft = userObjectParser.respectReplenishesLeft;
      this._maxRespectPerDay = userObjectParser.maxRespectPerDay;
      this._petRespectLeft = userObjectParser.petRespectLeft;
      this._figure = userObjectParser.figure;
      this._gender = userObjectParser.sex;
      this._realName = userObjectParser.realName;
      this._nameChangeAllowed = userObjectParser.nameChangeAllowed;
      this._accountSafetyLocked = userObjectParser.accountSafetyLocked;
      this.updateDocumentTitle(this._name);
    }
  }
  onUserChange(messageEvent) {
    let userChangeEvent = messageEvent;
    if (userChangeEvent.id === -1) {
      this._figure = userChangeEvent.figure;
      this._gender = userChangeEvent.sex;
    }
  }
  onFigureUpdate(messageEvent) {
    let figureUpdateEvent = messageEvent;
    this._figure = figureUpdateEvent.figure;
    this._gender = figureUpdateEvent.gender;
    HabboWebTools.updateFigure(this._figure);
  }
  onNftChatStyles(messageEvent) {
    let nftChatStylesParser = ClassUtils.getParserAs(messageEvent, UserNftChatStylesMessageParser);
    if (nftChatStylesParser != null) {
      this._nftChatStyles = [...(nftChatStylesParser.chatStyleIds ?? [])];
      // patch 018-chat-style-menu-refresh
      this.events.dispatchEvent?.(new SessionDataToWidgetEvent(SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED));
      // end patch 018-chat-style-menu-refresh
    }
  }
  onPurchasableChatStyles(messageEvent) {
    let purchasableChatStylesParser = ClassUtils.getParserAs(messageEvent, UserPurchasableChatStylesMessageParser);
    if (purchasableChatStylesParser != null) {
      this._purchasableChatStyles = [...(purchasableChatStylesParser.chatStyleIds ?? [])];
    }
  }
  onPurchasableChatStyleChanged(messageEvent) {
    let purchasableChatStyleChangedParser = ClassUtils.getParserAs(
      messageEvent,
      UserPurchasableChatStyleChangedMessageParser,
    );
    if (purchasableChatStyleChangedParser == null) return;
    let styleId = purchasableChatStyleChangedParser.styleId;
    if (!this._purchasableChatStyles.includes(styleId)) {
      this._purchasableChatStyles.push(styleId);
    }
    // patch 018-chat-style-menu-refresh
    this.events.dispatchEvent?.(new SessionDataToWidgetEvent(SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED));
    // end patch 018-chat-style-menu-refresh
  }
  onUserNameChange(messageEvent) {
    let userNameChangedParser = ClassUtils.getParserAs(messageEvent, UserNameChangedMessageParser);
    if (userNameChangedParser != null) {
      if (userNameChangedParser.webId === this._id) {
        this._name = userNameChangedParser.newName;
      }
      this.events.dispatchEvent?.(new UserNameUpdateEvent(userNameChangedParser.newName));
    }
  }
  onChangeUserNameResult(changeUserNameResultMessageEvent) {
    let changeUserNameResultParser = ClassUtils.getParserAs(
      changeUserNameResultMessageEvent,
      ChangeUserNameResultMessageParser,
    );
    if (
      changeUserNameResultParser != null &&
      changeUserNameResultParser.resultCode === ChangeUserNameResultMessageEvent.NAME_OK
    ) {
      this._name = changeUserNameResultParser.name;
      this.updateDocumentTitle(this._name);
      this._nameChangeAllowed = false;
    }
  }
  updateDocumentTitle(userName) {
    if (typeof document > "u" || !this.propertyExists(HabboProperty.ENVIRONMENT_ID)) return;
    let environmentId = this.getProperty(HabboProperty.ENVIRONMENT_ID);
    environmentId = environmentId.replace("pt", "br");
    environmentId = environmentId.replace("en", "com");
    document.title = `Habbo ${environmentId.toUpperCase()} | ${userName}`;
  }
  onMysteryBoxKeys(mysteryBoxKeysMessageEvent) {
    let mysteryBoxKeysParser = ClassUtils.getParserAs(mysteryBoxKeysMessageEvent, MysteryBoxKeysMessageParser);
    if (mysteryBoxKeysParser != null) {
      this._mysteryBoxColor = mysteryBoxKeysParser.boxColor ?? "";
      this._mysteryKeyColor = mysteryBoxKeysParser.keyColor ?? "";
      this.events.dispatchEvent?.(new MysteryBoxKeysUpdateEvent(this._mysteryBoxColor, this._mysteryKeyColor));
    }
  }
  onAccountPreferences(accountPreferencesEvent) {
    let accountPreferencesParser = ClassUtils.getParserAs(accountPreferencesEvent, AccountPreferencesParser);
    if (accountPreferencesParser != null) {
      this._isRoomCameraFollowDisabled = accountPreferencesParser.roomCameraFollowDisabled;
      this._keyboardLayout = accountPreferencesParser.keyboardLayout;
      this._uiFlags = accountPreferencesParser.uiFlags;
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
    let emailStatusParser = ClassUtils.getParserAs(emailStatusResultEvent, EmailStatusParser);
    if (emailStatusParser != null) {
      this._isEmailVerified = emailStatusParser.isVerified;
    }
  }
  onAvailabilityStatus(messageEvent) {
    let availabilityStatusParser = ClassUtils.getParserAs(messageEvent, AvailabilityStatusMessageParser);
    if (availabilityStatusParser != null) {
      this._systemOpen = availabilityStatusParser.isOpen;
      this._systemShutDown = availabilityStatusParser.onShutDown;
      if (this._furnitureReady && !this._furniDataListenersNotified) {
        this.notifyFurniDataListeners();
      }
    }
  }
  onPetRespectFailed(petRespectFailedEvent) {
    this._petRespectLeft += 1;
  }
  onAccountSafetyLockStatusChanged(accountSafetyLockStatusChangeMessageEvent) {
    let accountSafetyLockStatusParser = ClassUtils.getParserAs(
      accountSafetyLockStatusChangeMessageEvent,
      AccountSafetyLockStatusChangeMessageParser,
    );
    if (accountSafetyLockStatusParser != null) {
      this._accountSafetyLocked =
        accountSafetyLockStatusParser.status === AccountSafetyLockStatusChangeMessageParser.SAFETY_LOCK_STATUS_LOCKED;
    }
  }
  onProductsReady(event) {
    this._productDataParser?.removeEventListener(ProductDataParser.READY, this.productsReadyListener);
    this._productsReady = true;
    for (let listener of this._productDataListeners)
      if (!listener.disposed) {
        listener.productDataReady();
      }
    this._productDataListeners = [];
  }
  onRoomReady(messageEvent) {
    let roomReadyParser = ClassUtils.getParserAs(messageEvent, RoomReadyMessageParser);
    if (roomReadyParser != null && roomReadyParser != null) {
      HabboWebTools.roomVisited(roomReadyParser.roomId);
    }
  }
  notifyFurniDataListeners() {
    this._furniDataListenersNotified = true;
    for (let listener of this._furniDataListeners) listener.furniDataReady();
  }
  setUIFlag(flag, enabled) {
    if (enabled) {
      if ((this._uiFlags & flag) !== 0) return;
      this._uiFlags |= flag;
    } else {
      if ((this._uiFlags & flag) === 0) return;
      this._uiFlags &= ~flag;
    }
    this._communication?.connection.send(new SetUIFlagsMessageComposer(this._uiFlags));
  }
  confirmSpecialCommand(roomId, message, command) {
    let session = this._roomSessionManager?.getSession(roomId) ?? null;
    if (!(
      session == null ||
      this._windowManager == null ||
      (!session.isRoomOwner &&
        !this.isAnyRoomController &&
        session.roomControllerLevel < RoomControllerLevelEnum.ROOM_CONTROLLER)
    )) {
      this._windowManager.confirm("${generic.alert.title}", message, 0, (alert, event) => {
        alert.dispose();
        if (event.type === WindowEvent.WINDOW_EVENT_OK) {
          this.sendSpecialCommandMessage(command);
        }
      });
    }
  }
};
