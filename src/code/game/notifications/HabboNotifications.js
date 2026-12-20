var HabboNotifications = class extends Component {
  static {
    __name(this, "HabboNotifications");
  }
  _productImageUtility = null;
  _petImageUtility = null;
  _disabled = false;
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboInventory(),
        (inventory) => {
          this._inventory = inventory;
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
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (catalog) => {
          this._catalog = catalog;
        },
        false,
        [
          {
            type: CatalogEvent.CATALOG_BUILDER_MEMBERSHIP_EXPIRED,
            callback: __name((event) => this.onBuilderMembershipExpired(event), "callback"),
          },
          {
            type: CatalogEvent.CATALOG_BUILDER_MEMBERSHIP_IN_GRACE,
            callback: __name((event) => this.onBuilderMembershipInGrace(event), "callback"),
          },
          {
            type: CatalogEvent.COLLECTIBLES_CLAIM_FAIL,
            callback: __name((event) => this.onCollectiblesClaimFail(event), "callback"),
          },
          {
            type: CatalogEvent.COLLECTIBLES_CLAIM_SUCCESS,
            callback: __name((event) => this.onCollectiblesClaimSuccess(event), "callback"),
          },
          {
            type: CatalogEvent.COLLECTIBLES_CLAIM_WAIT,
            callback: __name((event) => this.onCollectiblesClaimWait(event), "callback"),
          },
          {
            type: CatalogEvent.COLLECTIBLES_MINT_FAIL,
            callback: __name((event) => this.onCollectiblesMintFail(event), "callback"),
          },
          {
            type: CatalogEvent.COLLECTIBLES_MINT_SUCCESS,
            callback: __name((event) => this.onCollectiblesMintSuccess(event), "callback"),
          },
        ],
      ),
      new ComponentDependency(new IIDHabboToolbar(), (toolBar) => {
        this._toolBar = toolBar;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (roomSessionManager) => {
          this._roomSessionManager = roomSessionManager;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboHelp(), (habboHelp) => {
        this._habboHelp = habboHelp;
      }),
      new ComponentDependency(
        new IIDHabboFreeFlowChat(),
        (freeFlowChat) => {
          this._freeFlowChat = freeFlowChat;
        },
        false,
      ),
      new ComponentDependency(
        new IIDRewardTrackController(),
        (rewardTrack) => {
          this._rewardTrack = rewardTrack;
        },
        false,
      ),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (avatarRenderManager) => {
          this._avatarRenderManager = avatarRenderManager;
        },
        false,
      ),
    ]);
  }
  get assetLibrary() {
    return this.assets;
  }
  get windowManager() {
    return this._windowManager;
  }
  get localization() {
    return this._localization;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get roomSessionManager() {
    return this._roomSessionManager;
  }
  get catalog() {
    return this._catalog;
  }
  get toolBar() {
    return this._toolBar;
  }
  get habboHelp() {
    return this._habboHelp;
  }
  get rewardTrack() {
    return this._rewardTrack;
  }
  get freeFlowChat() {
    return this._freeFlowChat;
  }
  get singularController() {
    return this._singularController;
  }
  get feedController() {
    return this._feedController;
  }
  get disabled() {
    return this._disabled;
  }
  set disabled(disabled) {
    this._disabled = disabled;
  }
  get productImageUtility() {
    return this._roomEngine == null || this._inventory == null
      ? null
      : (this._productImageUtility == null &&
          (this._productImageUtility = new ProductImageUtility(this._roomEngine, this._inventory)),
        this._productImageUtility);
  }
  get petImageUtility() {
    return this._roomEngine == null
      ? null
      : (this._petImageUtility == null && (this._petImageUtility = new PetImageUtility(this._roomEngine)),
        this._petImageUtility);
  }
  get communication() {
    return this._communication;
  }
  get avatarRenderManager_() {
    return this._avatarRenderManager;
  }
  initComponent() {
    this._singularController = new SingularNotificationController(this);
    this._incoming = new NotificationsIncomingMessages(this, this._communication);
    false;
  }
  dispose() {
    if (!this.disposed) {
      this._incoming?.dispose();
      this._incoming = null;
      this._singularController?.dispose();
      this._singularController = null;
      this._feedController?.dispose();
      this._feedController = null;
      this._petImageUtility?.dispose();
      this._petImageUtility = null;
      this._productImageUtility?.dispose();
      this._productImageUtility = null;
      super.dispose();
    }
  }
  activate() {
    this._feedController?.setFeedEnabled(true);
    this._communication?.connection.send(new GetMOTDMessageComposer());
  }
  addSongPlayingNotification(e, t) {
    this._singularController?.addSongPlayingNotification(e, t);
  }
  addItem(e, t, r = null, a = null, s = null) {
    let o = null;
    if (r != null) {
      o = this.assets.getAssetByName(r)?.content?.clone() ?? null;
    }
    this.addItemWithBitmap(e, t, o, a, s);
  }
  addItemWithBitmap(e, t, bitmapData = null, a = null, s = null) {
    this._singularController?.addItem(e, t, bitmapData, null, null, a, s);
  }
  removeNotificationById(e) {
    if (e != null) {
      this._singularController?.removeNotificationById(e);
    }
  }
  showNotification(e, map = null) {
    let r = map ?? new HabboMap();
    let a = `notification.${e}`;
    if (this.propertyExists(a))
      try {
        let s = JSON.parse(this.getProperty(a));
        for (let [o, d] of Object.entries(s)) r.setProperty(o, d);
      } catch {}
    if (r.getValue("display") === "BUBBLE") {
      let notificationPart = this.getNotificationPart(r, e, "message", true);
      let notificationPart2 = this.getNotificationPart(r, e, "linkUrl", false);
      let d = notificationPart2 != null && notificationPart2.substring(0, 6) === "event:";
      let c = this.getNotificationImageUrl(r, e);
      let f = null;
      if (c.length > 0 && !c.includes("${image.library.url}")) {
        let assetByName = this.assets.getAssetByName(c);
        if (assetByName?.content != null) {
          f = assetByName.content?.clone() ?? null;
          if (f != null) {
            c = "";
          }
        }
      }
      this._singularController?.addItem(
        notificationPart,
        NotificationType.INFO,
        f,
        c.length > 0 ? c : null,
        null,
        d ? notificationPart2.substring(6) : notificationPart2,
      );
    } else new NotificationPopup(this, e, r);
  }
  getNotificationPart(map, t, r, a) {
    if (map?.hasKey(r)) return String(map.getValue(r) ?? "");
    let s = ["notification", t, r].join(".");
    return this._localization?.hasLocalization(s) || a
      ? (this._localization?.getLocalizationWithParamMap(s, s, map) ?? s)
      : "";
  }
  getNotificationImageUrl(map, t) {
    let r = String(map?.getValue("image") ?? "");
    return r.length > 0 ? r : "${image.library.url}notifications/" + t.replace(/\./g, "_") + ".png";
  }
  createLinkEvent(e) {
    this.context.createLinkEvent(e);
  }
  onBuilderMembershipInGrace = __name((e) => {
    this.showNotification("builders_club.membership_in_grace", null);
  }, "onBuilderMembershipInGrace");
  onBuilderMembershipExpired = __name((e) => {
    this.showNotification("builders_club.membership_expired", null);
  }, "onBuilderMembershipExpired");
  onCollectiblesClaimFail = __name((e) => {
    this.addItem(
      this._localization?.getLocalization("collectibles.claiming.failed") ?? "",
      NotificationType.INFO,
      "icon_curator_stamp_large_png",
    );
  }, "onCollectiblesClaimFail");
  onCollectiblesClaimSuccess = __name((e) => {
    this.addItem(
      this._localization?.getLocalization("collectibles.claiming.success") ?? "",
      NotificationType.INFO,
      "icon_curator_stamp_large_png",
    );
  }, "onCollectiblesClaimSuccess");
  onCollectiblesClaimWait = __name((e) => {
    this.addItem(
      this._localization?.getLocalization("collectibles.claiming.wait") ?? "",
      NotificationType.INFO,
      "icon_curator_stamp_large_png",
    );
  }, "onCollectiblesClaimWait");
  onCollectiblesMintFail = __name((e) => {
    this.addItem(
      this._localization?.getLocalization("shop.minting.failed") ?? "",
      NotificationType.INFO,
      "icon_curator_stamp_large_png",
    );
  }, "onCollectiblesMintFail");
  onCollectiblesMintSuccess = __name((e) => {
    this.addItem(
      this._localization?.getLocalization("shop.minting.success") ?? "",
      NotificationType.INFO,
      "icon_curator_stamp_large_png",
    );
  }, "onCollectiblesMintSuccess");
};
