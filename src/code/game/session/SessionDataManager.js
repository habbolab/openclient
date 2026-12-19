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
  constructor(e, t = 0, r = null) {
    super(e, t, r);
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
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (e) => {
          this._localization = e;
        },
        true,
        [{ type: HabboLocalizationEventType.LANGUAGE_CHANGED, callback: this._r39afaf846fce13.bind(this) }],
      ),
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
  _r45bfdf35620222 = 0;
  get keyboardLayout() {
    return this._r45bfdf35620222;
  }
  set keyboardLayout(e) {
    if (e !== this._r45bfdf35620222) {
      this._r45bfdf35620222 = e;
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
    let t = this._roomSessionManager?.getSession(e) ?? null;
    if (t != null && (t.isRoomOwner || this.isAnyRoomController)) {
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
    let t = this._furniDataListeners.indexOf(e);
    if (t >= 0) {
      this._furniDataListeners.splice(t, 1);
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
      let r = this.assets.getAssetByName(e);
      return this._windowManager?.buildFromXML(xmlFactory(String(r?.content ?? ""))) ?? null;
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
    if (this._focusListenersAdded || typeof window > "u") return;
    let e = this.onClientFocusLost.bind(this);
    let t = this.onClientFocusGained.bind(this);
    let r = this.onDocumentVisibilityChange.bind(this);
    let a = this.context.events;
    let s = __name(() => {
      if (this._focusLost) {
        this.send(new ClientFocusLostMessageComposer());
      }
    }, "_i813461a0b59dc2");
    a?.addEventListener?.(HabboCommunicationEvent.HANDSHAKED, s);
    window.addEventListener("blur", e);
    window.addEventListener("focus", t);
    globalThis.document?.addEventListener("visibilitychange", r);
    this._focusListenersAdded = () => {
      a?.removeEventListener?.(HabboCommunicationEvent.HANDSHAKED, s);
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
    let e = this._localization?.getGameDataResources() ?? null;
    let t = e?.getFurniDataUrl() ?? "";
    let r = this._newFurniDataHash ?? e?.getFurniDataHash() ?? "";
    return t.length > 0 && r.length > 0 ? `${t}/${r}` : this.getProperty("furnidata.load.url");
  }
  resolveProductDataUrl() {
    let e = this._localization?.getGameDataResources() ?? null;
    let t = e?.getProductDataUrl() ?? "";
    let r = e?.getProductDataHash() ?? "";
    return t.length > 0 && r.length > 0 ? `${t}/${r}` : this.getProperty("productdata.load.url");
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
    if (this._re3ec09798c2359.current != null) {
      this.events.dispatchEvent?.(new SessionDataEvent(SessionDataEvent._rdafd2ce947d42d));
    }
    if (!this._furniDataListenersNotified) {
      this.notifyFurniDataListeners();
    }
  }
  _r39afaf846fce13() {
    let e = this._localization?._r199f2e8da05a52();
    let t = this._localization?.getActiveLocalizationDefinition()?.languageCode;
    let r = e == null ? null : `${t}/${e.getExternalTextsUrl()}/${e.getExternalTextsHash()}`;
    let a = r !== this._r08df004ff3dba8;
    this._r08df004ff3dba8 = r;
    let s = this._rdc644d135e5082();
    if (a && !s) {
      this.events.dispatchEvent?.(new SessionDataEvent(SessionDataEvent._rff375bf51cf176));
    }
  }
  _rdc644d135e5082() {
    let e = this._localization;
    let t = e?._r199f2e8da05a52();
    let r = t?.getFurniDataUrl() ?? "";
    let a = t?.getFurniDataHash() ?? "";
    let s = this._newFurniDataHash ?? e?.getGameDataResources()?.getFurniDataHash();
    let o = r && a && a !== s ? `${r}/${a}` : null;
    if (o === this._ra9a9dd6772375b?.url) return false;
    this._ra9a9dd6772375b?.controller.abort();
    this._ra9a9dd6772375b = null;
    if (o == null) {
      let f = a && a === s ? e?.getActiveLocalizationDefinition()?.languageCode : void 0;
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
    let r = this._re3ec09798c2359;
    let a = r.current;
    let s = (r.language === "tr") != (t === "tr");
    r.current = e;
    r.language = t;
    let o = s;
    if (a !== e) {
      let d = this._ra75ee4030e2cfc(this._floorItems, "roomItem", a?.floor);
      let c = this._ra75ee4030e2cfc(this._wallItems, "wallItem", a?.wall);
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
      let c = s.localizedName;
      if (c !== d) {
        this._localization?.updateLocalization(`${t}.name.${s.id}`, c);
        a = true;
      }
      a ||= (o == null) != (s._r3852e66cb6df46 == null);
    }
    return a;
  }
  onUserRights(e) {
    let t = e;
    this._clubLevel = t.clubLevel !== HabboClubLevelEnum.NO_CLUB ? HabboClubLevelEnum.VIP : HabboClubLevelEnum.NO_CLUB;
    this._securityLevel = t.securityLevel;
    this._topSecurityLevel = Math.max(this._topSecurityLevel, t.securityLevel);
    this._isAmbassador = t.isAmbassador;
  }
  onNoobnessLevelEvent(e) {
    this._noobnessLevel = e.noobnessLevel;
    if (this._noobnessLevel !== NoobnessLevelEnum.OLD_IDENTITY) {
      this.context.configuration?.setProperty("new.identity", "1");
    }
  }
  onUserObject(e) {
    let t = ClassUtils.getParserAs(e, UserObjectMessageParser);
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
  onUserChange(e) {
    let t = e;
    if (t.id === -1) {
      this._figure = t.figure;
      this._gender = t.sex;
    }
  }
  onFigureUpdate(e) {
    let t = e;
    this._figure = t.figure;
    this._gender = t.gender;
    HabboWebTools.updateFigure(this._figure);
  }
  onNftChatStyles(e) {
    let t = ClassUtils.getParserAs(e, UserNftChatStylesMessageParser);
    if (t != null) {
      this._nftChatStyles = [...(t.chatStyleIds ?? [])];
      // patch 018-chat-style-menu-refresh
      this.events.dispatchEvent?.(new SessionDataToWidgetEvent(SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED));
      // end patch 018-chat-style-menu-refresh
    }
  }
  onPurchasableChatStyles(e) {
    let t = ClassUtils.getParserAs(e, UserPurchasableChatStylesMessageParser);
    if (t != null) {
      this._purchasableChatStyles = [...(t.chatStyleIds ?? [])];
    }
  }
  onPurchasableChatStyleChanged(e) {
    let t = ClassUtils.getParserAs(e, UserPurchasableChatStyleChangedMessageParser);
    if (t == null) return;
    let r = t.styleId;
    if (!this._purchasableChatStyles.includes(r)) {
      this._purchasableChatStyles.push(r);
    }
    // patch 018-chat-style-menu-refresh
    this.events.dispatchEvent?.(new SessionDataToWidgetEvent(SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED));
    // end patch 018-chat-style-menu-refresh
  }
  onUserNameChange(e) {
    let t = ClassUtils.getParserAs(e, UserNameChangedMessageParser);
    if (t != null) {
      if (t.webId === this._id) {
        this._name = t.newName;
      }
      this.events.dispatchEvent?.(new UserNameUpdateEvent(t.newName));
    }
  }
  onChangeUserNameResult(e) {
    let t = ClassUtils.getParserAs(e, ChangeUserNameResultMessageParser);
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
  onMysteryBoxKeys(e) {
    let t = ClassUtils.getParserAs(e, MysteryBoxKeysMessageParser);
    if (t != null) {
      this._mysteryBoxColor = t.boxColor ?? "";
      this._mysteryKeyColor = t.keyColor ?? "";
      this.events.dispatchEvent?.(new MysteryBoxKeysUpdateEvent(this._mysteryBoxColor, this._mysteryKeyColor));
    }
  }
  onAccountPreferences(e) {
    let t = ClassUtils.getParserAs(e, AccountPreferencesParser);
    if (t != null) {
      this._isRoomCameraFollowDisabled = t.roomCameraFollowDisabled;
      this._r45bfdf35620222 = t.keyboardLayout;
      this._uiFlags = t.uiFlags;
      this.events.dispatchEvent?.(new SessionDataPreferencesEvent(this._uiFlags));
    }
  }
  onInClientLink(e) {
    let t = e.link;
    if (typeof t == "string" && t.length > 0) {
      this.context.createLinkEvent?.(t);
    }
  }
  onEmailStatus(e) {
    let t = ClassUtils.getParserAs(e, EmailStatusParser);
    if (t != null) {
      this._isEmailVerified = t.isVerified;
    }
  }
  onAvailabilityStatus(e) {
    let t = ClassUtils.getParserAs(e, AvailabilityStatusMessageParser);
    if (t != null) {
      this._systemOpen = t.isOpen;
      this._systemShutDown = t.onShutDown;
      if (this._furnitureReady && !this._furniDataListenersNotified) {
        this.notifyFurniDataListeners();
      }
    }
  }
  onPetRespectFailed(e) {
    this._petRespectLeft += 1;
  }
  onAccountSafetyLockStatusChanged(e) {
    let t = ClassUtils.getParserAs(e, AccountSafetyLockStatusChangeMessageParser);
    if (t != null) {
      this._accountSafetyLocked = t.status === AccountSafetyLockStatusChangeMessageParser.SAFETY_LOCK_STATUS_LOCKED;
    }
  }
  onProductsReady(e) {
    this._productDataParser?.removeEventListener(ProductDataParser.READY, this.productsReadyListener);
    this._productsReady = true;
    for (let t of this._productDataListeners)
      if (!t.disposed) {
        t.productDataReady();
      }
    this._productDataListeners = [];
  }
  onRoomReady(e) {
    let t = ClassUtils.getParserAs(e, RoomReadyMessageParser);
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
    let a = this._roomSessionManager?.getSession(e) ?? null;
    if (!(
      a == null ||
      this._windowManager == null ||
      (!a.isRoomOwner && !this.isAnyRoomController && a.roomControllerLevel < RoomControllerLevelEnum.ROOM_CONTROLLER)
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
