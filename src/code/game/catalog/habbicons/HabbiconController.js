var HabbiconController = class HabbiconController extends Component {
  static {
    __name(this, "HabbiconController");
  }
  static RECENT_HABBICON_LIMIT = 10;
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communicationManager) => {
          this._communicationManager = communicationManager;
        },
        true,
      ),
      new ComponentDependency(
        new IIDHabboConfigurationManager(),
        (configurationManager) => {
          this._configurationManager = configurationManager;
        },
        true,
      ),
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (localizationManager) => {
          this._localizationManager = localizationManager;
        },
        true,
      ),
      new ComponentDependency(
        new IIDHabboNotifications(),
        (notifications) => {
          this._notifications = notifications;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
    ]);
  }
  initComponent() {
    this._messageEvents = [];
    this._eventDispatcher = new EventDispatcher();
    this._ownedHabbiconsById = new Map();
    this._unseenHabbiconIds = new Set();
    this._recentHabbiconIds = [];
    this._shopSetsByCollectionId = new Map();
    this._shopEntriesByHabbiconId = new Map();
    this._shopSets = [];
    this._hasLoadedOwnedHabbicons = false;
    this._hasLoadedShopData = false;
    this._ownedHabbiconsRequested = false;
    this._shopDataRequested = false;
    this._pendingPurchaseRefresh = false;
    this._view = null;
    this._purchaseConfirmationView = null;
    this._assetsLoadedListener = (event) => this.onHabbiconAssetsLoaded(event);
    if (this.habbiconsEnabled()) {
      this.context.addLinkEventTracker(this);
      this.addMessageEvent(new UserHabbiconsEvent((event) => this.onUserHabbicons(event)));
      this.addMessageEvent(new UserHabbiconStatusChangedEvent((event) => this.onUserHabbiconStatusChanged(event)));
      this.addMessageEvent(new HabbiconShopDataEvent((event) => this.onHabbiconShopData(event)));
      this.addMessageEvent(new HabbiconInfoEvent((event) => this.onHabbiconInfo(event)));
      this.addMessageEvent(new RoomUseHabbiconEvent((event) => this.onRoomUseHabbicon(event)));
      this.addMessageEvent(new PurchaseOKMessageEvent((event) => this.onPurchaseOk(event)));
      this.addMessageEvent(new NotEnoughBalanceMessageEvent(() => this.onNotEnoughBalance()));
      this.addMessageEvent(new PurchaseErrorMessageEvent((event) => this.onPurchaseFailed(event)));
      this.addMessageEvent(new PurchaseNotAllowedMessageEvent((event) => this.onPurchaseFailed(event)));
      HabbiconAssetManager.configure(this._configurationManager);
      HabbiconAssetManager.addEventListener(HabbiconAssetManager.ASSETS_LOADED, this._assetsLoadedListener);
      HabbiconAssetManager.preload();
    }
  }
  get linkPattern() {
    return "habbicons/";
  }
  get configuration() {
    return this._configurationManager;
  }
  linkReceived(e) {
    if (!this.habbiconsEnabled()) return;
    let t = e.split("/");
    if (!(t.length < 2)) {
      if (t[1] === "open") {
        this.openHabbiconHub();
      }
    }
  }
  openHabbiconHub() {
    if (this.habbiconsEnabled()) {
      this.resetUnseenHabbicons();
      if (!this._view || this._view.disposed) {
        this._view = new HabbiconView(this, this._windowManager);
      }
      this._view.showWindow();
    }
  }
  get hasLoadedOwnedHabbicons() {
    return this._hasLoadedOwnedHabbicons;
  }
  get hasLoadedShopData() {
    return this._hasLoadedShopData;
  }
  get ownedHabbicons() {
    return [...this._ownedHabbiconsById.values()];
  }
  get recentHabbiconIds() {
    return this._recentHabbiconIds.concat();
  }
  get shopCollections() {
    return this._shopSets.concat();
  }
  get unseenHabbiconCount() {
    return this._unseenHabbiconIds.size;
  }
  get localizationManager() {
    return this._localizationManager;
  }
  addEventListener(e, callback) {
    this._eventDispatcher.addEventListener(e, callback);
  }
  removeEventListener(e, callback) {
    this._eventDispatcher.removeEventListener(e, callback);
  }
  getShopData(e = false) {
    if (this.habbiconsEnabled()) {
      if (this._hasLoadedShopData && !e) {
        this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.SHOP_DATA_UPDATED));
        return;
      }
      if (!this._shopDataRequested) {
        this._shopDataRequested = this.send(new GetHabbiconShopDataMessageComposer());
      }
    }
  }
  getHabbiconInfo(e) {
    if (this.habbiconsEnabled()) {
      this.send(new GetHabbiconInfoMessageComposer(e));
    }
  }
  noteHabbiconUsed(e) {
    if (!(!this.habbiconsEnabled() || e <= 0)) {
      this.addRecentHabbiconId(e);
      this._eventDispatcher.dispatchEvent(
        new HabbiconControllerEvent(HabbiconControllerEvent.RECENT_HABBICONS_UPDATED, e),
      );
    }
  }
  isUnseenHabbicon(e) {
    return this._unseenHabbiconIds.has(e);
  }
  removeUnseenHabbicon(e) {
    if (this._unseenHabbiconIds.delete(e)) {
      this._eventDispatcher.dispatchEvent(
        new HabbiconControllerEvent(HabbiconControllerEvent.UNSEEN_HABBICONS_UPDATED, e),
      );
    }
  }
  resetUnseenHabbicons() {
    if (this._unseenHabbiconIds.size !== 0) {
      this._unseenHabbiconIds.clear();
      this._eventDispatcher.dispatchEvent(
        new HabbiconControllerEvent(HabbiconControllerEvent.UNSEEN_HABBICONS_UPDATED),
      );
    }
  }
  buyHabbicon(e) {
    if (this.habbiconsEnabled()) {
      this._pendingPurchaseRefresh = true;
      this.send(new BuyHabbiconMessageComposer(e));
    }
  }
  buyHabbiconCollection(e) {
    if (this.habbiconsEnabled()) {
      this._pendingPurchaseRefresh = true;
      this.send(new BuyHabbiconCollectionMessageComposer(e));
    }
  }
  openHabbiconPurchaseConfirmation(habbiconEntryModel) {
    if (!(!this.habbiconsEnabled() || habbiconEntryModel == null || !habbiconEntryModel.purchasable)) {
      this.closeHabbiconPurchaseConfirmation();
      this._purchaseConfirmationView = new HabbiconPurchaseConfirmationView(this, this._windowManager);
      this._purchaseConfirmationView.initializeForHabbicon(habbiconEntryModel);
      this._purchaseConfirmationView.show();
    }
  }
  openHabbiconSetPurchaseConfirmation(habbiconSetModel) {
    if (!(!this.habbiconsEnabled() || habbiconSetModel == null || !habbiconSetModel.canBuy)) {
      this.closeHabbiconPurchaseConfirmation();
      this._purchaseConfirmationView = new HabbiconPurchaseConfirmationView(this, this._windowManager);
      this._purchaseConfirmationView.initializeForSet(habbiconSetModel);
      this._purchaseConfirmationView.show();
    }
  }
  closeHabbiconPurchaseConfirmation() {
    if (this._purchaseConfirmationView != null) {
      this._purchaseConfirmationView.dispose();
      this._purchaseConfirmationView = null;
    }
  }
  claimHabbicon(e) {
    if (this.habbiconsEnabled()) {
      this._pendingPurchaseRefresh = true;
      this.send(new ClaimHabbiconMessageComposer(e));
    }
  }
  favoriteHabbicon(e) {
    if (this.habbiconsEnabled()) {
      this.send(new FavoriteHabbiconMessageComposer(e));
    }
  }
  unfavoriteHabbicon(e) {
    if (this.habbiconsEnabled()) {
      this.send(new UnfavoriteHabbiconMessageComposer(e));
    }
  }
  tryGetOwnedHabbicon(e) {
    return this._ownedHabbiconsById.get(e) ?? null;
  }
  tryGetShopItem(e) {
    return this._shopEntriesByHabbiconId.get(e) ?? null;
  }
  addMessageEvent(messageEvent) {
    if (this._communicationManager != null) {
      this._messageEvents.push(this._communicationManager.addHabboConnectionMessageEvent(messageEvent));
    }
  }
  removeMessageEvent(messageEvent) {
    this._communicationManager?.removeHabboConnectionMessageEvent(messageEvent);
  }
  send(e) {
    return this._communicationManager?.connection == null
      ? false
      : (this._communicationManager.connection.send(e), true);
  }
  onUserHabbicons(userHabbiconsEvent) {
    let parser = userHabbiconsEvent.getParser();
    let hasLoadedOwnedHabbicons = this._hasLoadedOwnedHabbicons;
    let ownedHabbiconsById = this._ownedHabbiconsById;
    this._ownedHabbiconsById = new Map();
    for (let s of parser.habbicons) {
      if (s == null) continue;
      let o = ownedHabbiconsById.get(s.habbiconId);
      this._ownedHabbiconsById.set(s.habbiconId, s);
      if (
        hasLoadedOwnedHabbicons &&
        this.isStoredUserState(s.habbiconState) &&
        (o == null || this.isClaimedRewardTransition(o.habbiconState, s.habbiconState))
      ) {
        this.handleNewOwnedHabbicon(s.habbiconId);
      }
    }
    this.setRecentHabbiconIds(parser.recentHabbiconIds);
    this._hasLoadedOwnedHabbicons = true;
    this._ownedHabbiconsRequested = false;
    this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED));
    this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.SHOP_DATA_UPDATED));
  }
  onUserHabbiconStatusChanged(userHabbiconStatusChangedEvent) {
    let { habbiconState: parser, habbiconId: parser2 } = userHabbiconStatusChangedEvent.getParser();
    let a = HabbiconState.NOT_OWNED;
    if (this.isStoredUserState(parser)) {
      let s = this._ownedHabbiconsById.get(parser2);
      if (s == null) {
        s = new UserHabbiconData();
        s.habbiconId = parser2;
        this._ownedHabbiconsById.set(parser2, s);
        this.handleNewOwnedHabbicon(parser2);
      } else {
        a = s.habbiconState;
      }
      s.habbiconState = parser;
      if (this.isClaimedRewardTransition(a, parser)) {
        this.handleNewOwnedHabbicon(parser2);
      }
    } else this._ownedHabbiconsById.delete(parser2);
    this.updateCachedShopItemState(parser2, parser, null);
    this._eventDispatcher.dispatchEvent(
      new HabbiconControllerEvent(HabbiconControllerEvent.HABBICON_STATUS_CHANGED, parser2),
    );
    this._eventDispatcher.dispatchEvent(
      new HabbiconControllerEvent(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED, parser2),
    );
    this._eventDispatcher.dispatchEvent(
      new HabbiconControllerEvent(HabbiconControllerEvent.SHOP_DATA_UPDATED, parser2),
    );
  }
  onHabbiconShopData(habbiconShopDataEvent) {
    this._shopSetsByCollectionId = new Map();
    this._shopEntriesByHabbiconId = new Map();
    this._shopSets = [];
    for (let t of habbiconShopDataEvent.getParser().collections)
      if (
        t != null &&
        (this._shopSetsByCollectionId.set(t.collectionId, t), this._shopSets.push(t), t.habbicons != null)
      )
        for (let r of t.habbicons)
          if (r != null) {
            this._shopEntriesByHabbiconId.set(r.habbiconId, r);
          }
    this._hasLoadedShopData = true;
    this._shopDataRequested = false;
    this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.SHOP_DATA_UPDATED));
  }
  onHabbiconInfo(habbiconInfoEvent) {
    let habbicon = habbiconInfoEvent.getParser().habbicon;
    if (habbicon != null) {
      this._shopEntriesByHabbiconId.set(habbicon.habbiconId, habbicon);
      this.updateCachedShopItemState(habbicon.habbiconId, habbicon.state, habbicon);
      this._eventDispatcher.dispatchEvent(
        new HabbiconControllerEvent(
          HabbiconControllerEvent.SHOP_DATA_UPDATED,
          habbicon.habbiconId,
          habbicon.collectionId,
        ),
      );
    }
  }
  onRoomUseHabbicon(roomUseHabbiconEvent) {
    if (!this.habbiconsEnabled()) return;
    let parser = roomUseHabbiconEvent.getParser();
    this._eventDispatcher.dispatchEvent(
      new HabbiconControllerEvent(HabbiconControllerEvent.ROOM_USE_HABBICON, parser.habbiconId, 0, parser.roomIndex),
    );
  }
  onPurchaseOk(purchaseOKMessageEvent) {
    if (this._pendingPurchaseRefresh) {
      this._pendingPurchaseRefresh = false;
      this.closeHabbiconPurchaseConfirmation();
      this.getShopData(true);
    }
  }
  onNotEnoughBalance() {
    if (this._pendingPurchaseRefresh) {
      this._pendingPurchaseRefresh = false;
      this.closeHabbiconPurchaseConfirmation();
    }
  }
  onPurchaseFailed(messageEvent) {
    if (this._pendingPurchaseRefresh) {
      this._pendingPurchaseRefresh = false;
      this._purchaseConfirmationView?.purchaseFailed();
    }
  }
  onHabbiconAssetsLoaded(event) {
    if (this.habbiconsEnabled()) {
      this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED));
      this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.SHOP_DATA_UPDATED));
    }
  }
  handleNewOwnedHabbicon(event) {
    if (!this._unseenHabbiconIds.has(event)) {
      this._unseenHabbiconIds.add(event);
      this._eventDispatcher.dispatchEvent(
        new HabbiconControllerEvent(HabbiconControllerEvent.UNSEEN_HABBICONS_UPDATED, event),
      );
    }
    this.showNewHabbiconNotification(event);
  }
  showNewHabbiconNotification(e) {
    if (this._notifications == null || this._localizationManager == null) return;
    let t = this.resolveHabbiconDisplayName(e);
    this._localizationManager.registerParameter("notification.new.habbicon", "habbicon_name", t);
    let localization = this._localizationManager.getLocalization("notification.new.habbicon");
    this._notifications.addItemWithBitmap(
      localization,
      NotificationType.HABBICON_RECEIVED,
      this.createHabbiconNotificationIcon(e),
      "habbicons/open",
    );
  }
  resolveHabbiconDisplayName(e) {
    let habbiconNameKey = HabbiconAssetManager.getHabbiconNameKey(e);
    return habbiconNameKey != null && habbiconNameKey.length > 0
      ? this._localizationManager.getLocalization(`habbicon_${habbiconNameKey}_name`, habbiconNameKey)
      : e.toString();
  }
  createHabbiconNotificationIcon(e) {
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(e, false);
    return previewBitmap != null ? previewBitmap.clone() : null;
  }
  habbiconsEnabled() {
    return this._configurationManager != null && this._configurationManager.getBoolean("habbicons.enabled");
  }
  updateCachedShopItemState(e, t, unknownHabboCommunicationMessagesParserHabbicons2 = null) {
    if (this.updateCachedRewardState(e, t)) return;
    if (unknownHabboCommunicationMessagesParserHabbicons2 != null)
      this._shopEntriesByHabbiconId.set(e, unknownHabboCommunicationMessagesParserHabbicons2);
    else if (
      ((unknownHabboCommunicationMessagesParserHabbicons2 = this._shopEntriesByHabbiconId.get(e) ?? null),
      unknownHabboCommunicationMessagesParserHabbicons2 == null)
    )
      return;
    unknownHabboCommunicationMessagesParserHabbicons2.state = t;
    let a = this._shopSetsByCollectionId.get(unknownHabboCommunicationMessagesParserHabbicons2.collectionId);
    if (!(a == null || a.habbicons == null)) {
      for (let i = 0; i < a.habbicons.length; i++) {
        let o = a.habbicons[i];
        if (!(o == null || o.habbiconId !== e)) {
          a.habbicons[i] = unknownHabboCommunicationMessagesParserHabbicons2;
          break;
        }
      }
      a.completed = this.isCollectionCompleted(a);
      if (a.completed) {
        this.markCollectionRewardClaimable(a);
      }
    }
  }
  updateCachedRewardState(e, t) {
    for (let r of this._shopSets)
      if (!(r == null || r.rewardHabbiconId !== e)) {
        r.rewardState = t;
        return true;
      }
    return false;
  }
  markCollectionRewardClaimable(unknownHabboCommunicationMessagesParserHabbicons3) {
    if (
      unknownHabboCommunicationMessagesParserHabbicons3 == null ||
      unknownHabboCommunicationMessagesParserHabbicons3.rewardHabbiconId <= 0 ||
      unknownHabboCommunicationMessagesParserHabbicons3.rewardState === HabbiconState.OWNED ||
      unknownHabboCommunicationMessagesParserHabbicons3.rewardState === HabbiconState.FAVORITED
    )
      return;
    unknownHabboCommunicationMessagesParserHabbicons3.rewardState = HabbiconState.CLAIMABLE;
    let t = this._ownedHabbiconsById.get(unknownHabboCommunicationMessagesParserHabbicons3.rewardHabbiconId);
    if (t == null) {
      t = new UserHabbiconData();
      t.habbiconId = unknownHabboCommunicationMessagesParserHabbicons3.rewardHabbiconId;
      this._ownedHabbiconsById.set(unknownHabboCommunicationMessagesParserHabbicons3.rewardHabbiconId, t);
    }
    t.habbiconState = HabbiconState.CLAIMABLE;
  }
  isStoredUserState(e) {
    return e === HabbiconState.CLAIMABLE || e === HabbiconState.OWNED || e === HabbiconState.FAVORITED;
  }
  isClaimedRewardTransition(e, t) {
    return e === HabbiconState.CLAIMABLE && (t === HabbiconState.OWNED || t === HabbiconState.FAVORITED);
  }
  isCollectionCompleted(unknownHabboCommunicationMessagesParserHabbicons3) {
    if (
      unknownHabboCommunicationMessagesParserHabbicons3 == null ||
      unknownHabboCommunicationMessagesParserHabbicons3.habbicons == null ||
      unknownHabboCommunicationMessagesParserHabbicons3.habbicons.length === 0
    )
      return false;
    for (let t of unknownHabboCommunicationMessagesParserHabbicons3.habbicons)
      if (t == null || !this.isStoredUserState(t.state)) return false;
    return true;
  }
  setRecentHabbiconIds(e) {
    this._recentHabbiconIds = [];
    if (e != null) for (let t of e) this._recentHabbiconIds.push(t);
  }
  addRecentHabbiconId(e) {
    if (e <= 0) return;
    let index = this._recentHabbiconIds.indexOf(e);
    if (index >= 0) {
      this._recentHabbiconIds.splice(index, 1);
    }
    this._recentHabbiconIds.unshift(e);
    if (this._recentHabbiconIds.length > HabbiconController.RECENT_HABBICON_LIMIT) {
      this._recentHabbiconIds.length = HabbiconController.RECENT_HABBICON_LIMIT;
    }
  }
  dispose() {
    if (!this.disposed) {
      for (let e of this._messageEvents) this.removeMessageEvent(e);
      if (this._view) {
        this._view.dispose();
        this._view = null;
      }
      this.closeHabbiconPurchaseConfirmation();
      HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this._assetsLoadedListener);
      this._messageEvents = null;
      this._eventDispatcher = null;
      this._ownedHabbiconsById = null;
      this._unseenHabbiconIds.clear();
      this._recentHabbiconIds = null;
      this._shopSetsByCollectionId = null;
      this._shopEntriesByHabbiconId = null;
      this._shopSets = null;
      this._communicationManager = null;
      this._configurationManager = null;
      this._localizationManager = null;
      this._windowManager = null;
      super.dispose();
    }
  }
};
