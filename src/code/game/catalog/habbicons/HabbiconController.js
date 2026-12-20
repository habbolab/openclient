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
  linkReceived(link) {
    if (!this.habbiconsEnabled()) return;
    let parts = link.split("/");
    if (!(parts.length < 2)) {
      if (parts[1] === "open") {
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
  addEventListener(type, callback) {
    this._eventDispatcher.addEventListener(type, callback);
  }
  removeEventListener(type, callback) {
    this._eventDispatcher.removeEventListener(type, callback);
  }
  getShopData(force = false) {
    if (this.habbiconsEnabled()) {
      if (this._hasLoadedShopData && !force) {
        this._eventDispatcher.dispatchEvent(new HabbiconControllerEvent(HabbiconControllerEvent.SHOP_DATA_UPDATED));
        return;
      }
      if (!this._shopDataRequested) {
        this._shopDataRequested = this.send(new GetHabbiconShopDataMessageComposer());
      }
    }
  }
  getHabbiconInfo(habbiconId) {
    if (this.habbiconsEnabled()) {
      this.send(new GetHabbiconInfoMessageComposer(habbiconId));
    }
  }
  noteHabbiconUsed(habbiconId) {
    if (!(!this.habbiconsEnabled() || habbiconId <= 0)) {
      this.addRecentHabbiconId(habbiconId);
      this._eventDispatcher.dispatchEvent(
        new HabbiconControllerEvent(HabbiconControllerEvent.RECENT_HABBICONS_UPDATED, habbiconId),
      );
    }
  }
  isUnseenHabbicon(habbiconId) {
    return this._unseenHabbiconIds.has(habbiconId);
  }
  removeUnseenHabbicon(habbiconId) {
    if (this._unseenHabbiconIds.delete(habbiconId)) {
      this._eventDispatcher.dispatchEvent(
        new HabbiconControllerEvent(HabbiconControllerEvent.UNSEEN_HABBICONS_UPDATED, habbiconId),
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
  buyHabbicon(habbiconId) {
    if (this.habbiconsEnabled()) {
      this._pendingPurchaseRefresh = true;
      this.send(new BuyHabbiconMessageComposer(habbiconId));
    }
  }
  buyHabbiconCollection(collectionId) {
    if (this.habbiconsEnabled()) {
      this._pendingPurchaseRefresh = true;
      this.send(new BuyHabbiconCollectionMessageComposer(collectionId));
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
  claimHabbicon(habbiconId) {
    if (this.habbiconsEnabled()) {
      this._pendingPurchaseRefresh = true;
      this.send(new ClaimHabbiconMessageComposer(habbiconId));
    }
  }
  favoriteHabbicon(habbiconId) {
    if (this.habbiconsEnabled()) {
      this.send(new FavoriteHabbiconMessageComposer(habbiconId));
    }
  }
  unfavoriteHabbicon(habbiconId) {
    if (this.habbiconsEnabled()) {
      this.send(new UnfavoriteHabbiconMessageComposer(habbiconId));
    }
  }
  tryGetOwnedHabbicon(habbiconId) {
    return this._ownedHabbiconsById.get(habbiconId) ?? null;
  }
  tryGetShopItem(habbiconId) {
    return this._shopEntriesByHabbiconId.get(habbiconId) ?? null;
  }
  addMessageEvent(messageEvent) {
    if (this._communicationManager != null) {
      this._messageEvents.push(this._communicationManager.addHabboConnectionMessageEvent(messageEvent));
    }
  }
  removeMessageEvent(messageEvent) {
    this._communicationManager?.removeHabboConnectionMessageEvent(messageEvent);
  }
  send(composer) {
    return this._communicationManager?.connection == null
      ? false
      : (this._communicationManager.connection.send(composer), true);
  }
  onUserHabbicons(userHabbiconsEvent) {
    let parser = userHabbiconsEvent.getParser();
    let hasLoadedOwnedHabbicons = this._hasLoadedOwnedHabbicons;
    let ownedHabbiconsById = this._ownedHabbiconsById;
    this._ownedHabbiconsById = new Map();
    for (let userHabbicon of parser.habbicons) {
      if (userHabbicon == null) continue;
      let previousHabbicon = ownedHabbiconsById.get(userHabbicon.habbiconId);
      this._ownedHabbiconsById.set(userHabbicon.habbiconId, userHabbicon);
      if (
        hasLoadedOwnedHabbicons &&
        this.isStoredUserState(userHabbicon.habbiconState) &&
        (previousHabbicon == null ||
          this.isClaimedRewardTransition(previousHabbicon.habbiconState, userHabbicon.habbiconState))
      ) {
        this.handleNewOwnedHabbicon(userHabbicon.habbiconId);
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
    let previousState = HabbiconState.NOT_OWNED;
    if (this.isStoredUserState(parser)) {
      let ownedHabbicon = this._ownedHabbiconsById.get(parser2);
      if (ownedHabbicon == null) {
        ownedHabbicon = new UserHabbiconData();
        ownedHabbicon.habbiconId = parser2;
        this._ownedHabbiconsById.set(parser2, ownedHabbicon);
        this.handleNewOwnedHabbicon(parser2);
      } else {
        previousState = ownedHabbicon.habbiconState;
      }
      ownedHabbicon.habbiconState = parser;
      if (this.isClaimedRewardTransition(previousState, parser)) {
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
    for (let collection of habbiconShopDataEvent.getParser().collections)
      if (
        collection != null &&
        (this._shopSetsByCollectionId.set(collection.collectionId, collection),
        this._shopSets.push(collection),
        collection.habbicons != null)
      )
        for (let habbicon of collection.habbicons)
          if (habbicon != null) {
            this._shopEntriesByHabbiconId.set(habbicon.habbiconId, habbicon);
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
  showNewHabbiconNotification(habbiconId) {
    if (this._notifications == null || this._localizationManager == null) return;
    let displayName = this.resolveHabbiconDisplayName(habbiconId);
    this._localizationManager.registerParameter("notification.new.habbicon", "habbicon_name", displayName);
    let localization = this._localizationManager.getLocalization("notification.new.habbicon");
    this._notifications.addItemWithBitmap(
      localization,
      NotificationType.HABBICON_RECEIVED,
      this.createHabbiconNotificationIcon(habbiconId),
      "habbicons/open",
    );
  }
  resolveHabbiconDisplayName(habbiconId) {
    let habbiconNameKey = HabbiconAssetManager.getHabbiconNameKey(habbiconId);
    return habbiconNameKey != null && habbiconNameKey.length > 0
      ? this._localizationManager.getLocalization(`habbicon_${habbiconNameKey}_name`, habbiconNameKey)
      : habbiconId.toString();
  }
  createHabbiconNotificationIcon(habbiconId) {
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(habbiconId, false);
    return previewBitmap != null ? previewBitmap.clone() : null;
  }
  habbiconsEnabled() {
    return this._configurationManager != null && this._configurationManager.getBoolean("habbicons.enabled");
  }
  updateCachedShopItemState(habbiconId, state, unknownHabboCommunicationMessagesParserHabbicons2 = null) {
    if (this.updateCachedRewardState(habbiconId, state)) return;
    if (unknownHabboCommunicationMessagesParserHabbicons2 != null)
      this._shopEntriesByHabbiconId.set(habbiconId, unknownHabboCommunicationMessagesParserHabbicons2);
    else if (
      ((unknownHabboCommunicationMessagesParserHabbicons2 = this._shopEntriesByHabbiconId.get(habbiconId) ?? null),
      unknownHabboCommunicationMessagesParserHabbicons2 == null)
    )
      return;
    unknownHabboCommunicationMessagesParserHabbicons2.state = state;
    let shopSet = this._shopSetsByCollectionId.get(unknownHabboCommunicationMessagesParserHabbicons2.collectionId);
    if (!(shopSet == null || shopSet.habbicons == null)) {
      for (let i = 0; i < shopSet.habbicons.length; i++) {
        let setEntry = shopSet.habbicons[i];
        if (!(setEntry == null || setEntry.habbiconId !== habbiconId)) {
          shopSet.habbicons[i] = unknownHabboCommunicationMessagesParserHabbicons2;
          break;
        }
      }
      shopSet.completed = this.isCollectionCompleted(shopSet);
      if (shopSet.completed) {
        this.markCollectionRewardClaimable(shopSet);
      }
    }
  }
  updateCachedRewardState(habbiconId, state) {
    for (let shopSet of this._shopSets)
      if (!(shopSet == null || shopSet.rewardHabbiconId !== habbiconId)) {
        shopSet.rewardState = state;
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
    let ownedHabbicon = this._ownedHabbiconsById.get(
      unknownHabboCommunicationMessagesParserHabbicons3.rewardHabbiconId,
    );
    if (ownedHabbicon == null) {
      ownedHabbicon = new UserHabbiconData();
      ownedHabbicon.habbiconId = unknownHabboCommunicationMessagesParserHabbicons3.rewardHabbiconId;
      this._ownedHabbiconsById.set(unknownHabboCommunicationMessagesParserHabbicons3.rewardHabbiconId, ownedHabbicon);
    }
    ownedHabbicon.habbiconState = HabbiconState.CLAIMABLE;
  }
  isStoredUserState(state) {
    return state === HabbiconState.CLAIMABLE || state === HabbiconState.OWNED || state === HabbiconState.FAVORITED;
  }
  isClaimedRewardTransition(previousState, newState) {
    return (
      previousState === HabbiconState.CLAIMABLE &&
      (newState === HabbiconState.OWNED || newState === HabbiconState.FAVORITED)
    );
  }
  isCollectionCompleted(unknownHabboCommunicationMessagesParserHabbicons3) {
    if (
      unknownHabboCommunicationMessagesParserHabbicons3 == null ||
      unknownHabboCommunicationMessagesParserHabbicons3.habbicons == null ||
      unknownHabboCommunicationMessagesParserHabbicons3.habbicons.length === 0
    )
      return false;
    for (let habbicon of unknownHabboCommunicationMessagesParserHabbicons3.habbicons)
      if (habbicon == null || !this.isStoredUserState(habbicon.state)) return false;
    return true;
  }
  setRecentHabbiconIds(habbiconIds) {
    this._recentHabbiconIds = [];
    if (habbiconIds != null) for (let habbiconId of habbiconIds) this._recentHabbiconIds.push(habbiconId);
  }
  addRecentHabbiconId(habbiconId) {
    if (habbiconId <= 0) return;
    let index = this._recentHabbiconIds.indexOf(habbiconId);
    if (index >= 0) {
      this._recentHabbiconIds.splice(index, 1);
    }
    this._recentHabbiconIds.unshift(habbiconId);
    if (this._recentHabbiconIds.length > HabbiconController.RECENT_HABBICON_LIMIT) {
      this._recentHabbiconIds.length = HabbiconController.RECENT_HABBICON_LIMIT;
    }
  }
  dispose() {
    if (!this.disposed) {
      for (let messageEvent of this._messageEvents) this.removeMessageEvent(messageEvent);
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
