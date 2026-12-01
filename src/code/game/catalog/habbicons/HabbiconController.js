var HabbiconController = class HabbiconController extends Component {
  static {
    __name(this, "HabbiconController");
  }
  static RECENT_HABBICON_LIMIT = 10;
  constructor(e, r = 0, t = null) {
    super(e, r, t);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (e) => {
          this._communicationManager = e;
        },
        true,
      ),
      new ComponentDependency(
        new IIDHabboConfigurationManager(),
        (e) => {
          this._configurationManager = e;
        },
        true,
      ),
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (e) => {
          this._localizationManager = e;
        },
        true,
      ),
      new ComponentDependency(
        new IIDHabboNotifications(),
        (e) => {
          this._notifications = e;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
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
    this._assetsLoadedListener = (e) => this.onHabbiconAssetsLoaded(e);
    if (this.habbiconsEnabled()) {
      this.context.addLinkEventTracker(this);
      this.addMessageEvent(new UserHabbiconsEvent((e) => this.onUserHabbicons(e)));
      this.addMessageEvent(new UserHabbiconStatusChangedEvent((e) => this.onUserHabbiconStatusChanged(e)));
      this.addMessageEvent(new HabbiconShopDataEvent((e) => this.onHabbiconShopData(e)));
      this.addMessageEvent(new HabbiconInfoEvent((e) => this.onHabbiconInfo(e)));
      this.addMessageEvent(new RoomUseHabbiconEvent((e) => this.onRoomUseHabbicon(e)));
      this.addMessageEvent(new PurchaseOKMessageEvent((e) => this.onPurchaseOk(e)));
      this.addMessageEvent(new NotEnoughBalanceMessageEvent(() => this.onNotEnoughBalance()));
      this.addMessageEvent(new PurchaseErrorMessageEvent((e) => this.onPurchaseFailed(e)));
      this.addMessageEvent(new PurchaseNotAllowedMessageEvent((e) => this.onPurchaseFailed(e)));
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
    let r = e.split("/");
    if (!(r.length < 2)) {
      if (r[1] === "open") {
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
  addEventListener(e, r) {
    this._eventDispatcher.addEventListener(e, r);
  }
  removeEventListener(e, r) {
    this._eventDispatcher.removeEventListener(e, r);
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
  openHabbiconPurchaseConfirmation(e) {
    if (!(!this.habbiconsEnabled() || e == null || !e.purchasable)) {
      this.closeHabbiconPurchaseConfirmation();
      this._purchaseConfirmationView = new HabbiconPurchaseConfirmationView(this, this._windowManager);
      this._purchaseConfirmationView.initializeForHabbicon(e);
      this._purchaseConfirmationView.show();
    }
  }
  openHabbiconSetPurchaseConfirmation(e) {
    if (!(!this.habbiconsEnabled() || e == null || !e.canBuy)) {
      this.closeHabbiconPurchaseConfirmation();
      this._purchaseConfirmationView = new HabbiconPurchaseConfirmationView(this, this._windowManager);
      this._purchaseConfirmationView.initializeForSet(e);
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
  addMessageEvent(e) {
    if (this._communicationManager != null) {
      this._messageEvents.push(this._communicationManager.addHabboConnectionMessageEvent(e));
    }
  }
  removeMessageEvent(e) {
    this._communicationManager?.removeHabboConnectionMessageEvent(e);
  }
  send(e) {
    return this._communicationManager?.connection == null
      ? false
      : (this._communicationManager.connection.send(e), true);
  }
  onUserHabbicons(e) {
    let r = e.getParser();
    let t = this._hasLoadedOwnedHabbicons;
    let i = this._ownedHabbiconsById;
    this._ownedHabbiconsById = new Map();
    for (let s of r.habbicons) {
      if (s == null) continue;
      let o = i.get(s.habbiconId);
      this._ownedHabbiconsById.set(s.habbiconId, s);
      if (
        t &&
        this.isStoredUserState(s.habbiconState) &&
        (o == null || this.isClaimedRewardTransition(o.habbiconState, s.habbiconState))
      ) {
        this.handleNewOwnedHabbicon(s.habbiconId);
      }
    }
    this.setRecentHabbiconIds(r.recentHabbiconIds);
    this._hasLoadedOwnedHabbicons = true;
    this._ownedHabbiconsRequested = false;
    this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED));
    this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.SHOP_DATA_UPDATED));
  }
  onUserHabbiconStatusChanged(e) {
    let { habbiconState: r, habbiconId: t } = e.getParser();
    let i = HabbiconState.NOT_OWNED;
    if (this.isStoredUserState(r)) {
      let s = this._ownedHabbiconsById.get(t);
      if (s == null) {
        s = new UserHabbiconData();
        s.habbiconId = t;
        this._ownedHabbiconsById.set(t, s);
        this.handleNewOwnedHabbicon(t);
      } else {
        i = s.habbiconState;
      }
      s.habbiconState = r;
      if (this.isClaimedRewardTransition(i, r)) {
        this.handleNewOwnedHabbicon(t);
      }
    } else this._ownedHabbiconsById.delete(t);
    this.updateCachedShopItemState(t, r, null);
    this._eventDispatcher.dispatchEvent(
      new HabbiconControllerEvent(HabbiconControllerEvent.HABBICON_STATUS_CHANGED, t),
    );
    this._eventDispatcher.dispatchEvent(
      new HabbiconControllerEvent(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED, t),
    );
    this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.SHOP_DATA_UPDATED, t));
  }
  onHabbiconShopData(e) {
    this._shopSetsByCollectionId = new Map();
    this._shopEntriesByHabbiconId = new Map();
    this._shopSets = [];
    for (let r of e.getParser().collections)
      if (
        r != null &&
        (this._shopSetsByCollectionId.set(r.collectionId, r), this._shopSets.push(r), r.habbicons != null)
      )
        for (let t of r.habbicons)
          if (t != null) {
            this._shopEntriesByHabbiconId.set(t.habbiconId, t);
          }
    this._hasLoadedShopData = true;
    this._shopDataRequested = false;
    this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.SHOP_DATA_UPDATED));
  }
  onHabbiconInfo(e) {
    let r = e.getParser().habbicon;
    if (r != null) {
      this._shopEntriesByHabbiconId.set(r.habbiconId, r);
      this.updateCachedShopItemState(r.habbiconId, r.state, r);
      this._eventDispatcher.dispatchEvent(
        new HabbiconControllerEvent(HabbiconControllerEvent.SHOP_DATA_UPDATED, r.habbiconId, r.collectionId),
      );
    }
  }
  onRoomUseHabbicon(e) {
    if (!this.habbiconsEnabled()) return;
    let r = e.getParser();
    this._eventDispatcher.dispatchEvent(
      new HabbiconControllerEvent(HabbiconControllerEvent.ROOM_USE_HABBICON, r.habbiconId, 0, r.roomIndex),
    );
  }
  onPurchaseOk(e) {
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
  onPurchaseFailed(e) {
    if (this._pendingPurchaseRefresh) {
      this._pendingPurchaseRefresh = false;
      this._purchaseConfirmationView?.purchaseFailed();
    }
  }
  onHabbiconAssetsLoaded(e) {
    if (this.habbiconsEnabled()) {
      this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED));
      this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.SHOP_DATA_UPDATED));
    }
  }
  handleNewOwnedHabbicon(e) {
    if (!this._unseenHabbiconIds.has(e)) {
      this._unseenHabbiconIds.add(e);
      this._eventDispatcher.dispatchEvent(
        new HabbiconControllerEvent(HabbiconControllerEvent.UNSEEN_HABBICONS_UPDATED, e),
      );
    }
    this.showNewHabbiconNotification(e);
  }
  showNewHabbiconNotification(e) {
    if (this._notifications == null || this._localizationManager == null) return;
    let r = this.resolveHabbiconDisplayName(e);
    this._localizationManager.registerParameter("notification.new.habbicon", "habbicon_name", r);
    let t = this._localizationManager.getLocalization("notification.new.habbicon");
    this._notifications.addItemWithBitmap(
      t,
      NotificationType.HABBICON_RECEIVED,
      this.createHabbiconNotificationIcon(e),
      "habbicons/open",
    );
  }
  resolveHabbiconDisplayName(e) {
    let r = HabbiconAssetManager.getHabbiconNameKey(e);
    return r != null && r.length > 0
      ? this._localizationManager.getLocalization(`habbicon_${r}_name`, r)
      : e.toString();
  }
  createHabbiconNotificationIcon(e) {
    let r = HabbiconAssetManager.getPreviewBitmap(e, false);
    return r != null ? r.clone() : null;
  }
  habbiconsEnabled() {
    return this._configurationManager != null && this._configurationManager.getBoolean("habbicons.enabled");
  }
  updateCachedShopItemState(e, r, t = null) {
    if (this.updateCachedRewardState(e, r)) return;
    if (t != null) this._shopEntriesByHabbiconId.set(e, t);
    else if (((t = this._shopEntriesByHabbiconId.get(e) ?? null), t == null)) return;
    t.state = r;
    let i = this._shopSetsByCollectionId.get(t.collectionId);
    if (!(i == null || i.habbicons == null)) {
      for (let s = 0; s < i.habbicons.length; s++) {
        let o = i.habbicons[s];
        if (!(o == null || o.habbiconId !== e)) {
          i.habbicons[s] = t;
          break;
        }
      }
      i.completed = this.isCollectionCompleted(i);
      if (i.completed) {
        this.markCollectionRewardClaimable(i);
      }
    }
  }
  updateCachedRewardState(e, r) {
    for (let t of this._shopSets)
      if (!(t == null || t.rewardHabbiconId !== e)) {
        t.rewardState = r;
        return true;
      }
    return false;
  }
  markCollectionRewardClaimable(e) {
    if (
      e == null ||
      e.rewardHabbiconId <= 0 ||
      e.rewardState === HabbiconState.OWNED ||
      e.rewardState === HabbiconState.FAVOURITED
    )
      return;
    e.rewardState = HabbiconState.CLAIMABLE;
    let r = this._ownedHabbiconsById.get(e.rewardHabbiconId);
    if (r == null) {
      r = new UserHabbiconData();
      r.habbiconId = e.rewardHabbiconId;
      this._ownedHabbiconsById.set(e.rewardHabbiconId, r);
    }
    r.habbiconState = HabbiconState.CLAIMABLE;
  }
  isStoredUserState(e) {
    return e === HabbiconState.CLAIMABLE || e === HabbiconState.OWNED || e === HabbiconState.FAVOURITED;
  }
  isClaimedRewardTransition(e, r) {
    return e === HabbiconState.CLAIMABLE && (r === HabbiconState.OWNED || r === HabbiconState.FAVOURITED);
  }
  isCollectionCompleted(e) {
    if (e == null || e.habbicons == null || e.habbicons.length === 0) return false;
    for (let r of e.habbicons) if (r == null || !this.isStoredUserState(r.state)) return false;
    return true;
  }
  setRecentHabbiconIds(e) {
    this._recentHabbiconIds = [];
    if (e != null) for (let r of e) this._recentHabbiconIds.push(r);
  }
  addRecentHabbiconId(e) {
    if (e <= 0) return;
    let r = this._recentHabbiconIds.indexOf(e);
    if (r >= 0) {
      this._recentHabbiconIds.splice(r, 1);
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
