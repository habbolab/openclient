var HabboNotifications = class extends Component {
  static {
    __name(this, "HabboNotifications");
  }
  _productImageUtility = null;
  _petImageUtility = null;
  _disabled = false;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboInventory(),
        (e) => {
          this._inventory = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboFriendList(),
        (e) => {
          this._friendList = e;
        },
        false,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionDataManager = e;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communication = e;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (e) => {
          this._roomEngine = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (e) => {
          this._catalog = e;
        },
        false,
        [
          {
            type: CatalogEvent.CATALOG_BUILDER_MEMBERSHIP_EXPIRED,
            callback: __name((e) => this.onBuilderMembershipExpired(e), "callback"),
          },
          {
            type: CatalogEvent.CATALOG_BUILDER_MEMBERSHIP_IN_GRACE,
            callback: __name((e) => this.onBuilderMembershipInGrace(e), "callback"),
          },
          {
            type: CatalogEvent.COLLECTIBLES_CLAIM_FAIL,
            callback: __name((e) => this.onCollectiblesClaimFail(e), "callback"),
          },
          {
            type: CatalogEvent.COLLECTIBLES_CLAIM_SUCCESS,
            callback: __name((e) => this.onCollectiblesClaimSuccess(e), "callback"),
          },
          {
            type: CatalogEvent.COLLECTIBLES_CLAIM_WAIT,
            callback: __name((e) => this.onCollectiblesClaimWait(e), "callback"),
          },
          {
            type: CatalogEvent.COLLECTIBLES_MINT_FAIL,
            callback: __name((e) => this.onCollectiblesMintFail(e), "callback"),
          },
          {
            type: CatalogEvent.COLLECTIBLES_MINT_SUCCESS,
            callback: __name((e) => this.onCollectiblesMintSuccess(e), "callback"),
          },
        ],
      ),
      new ComponentDependency(new IIDHabboToolbar(), (e) => {
        this._toolBar = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localization = e;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (e) => {
          this._roomSessionManager = e;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboHelp(), (e) => {
        this._habboHelp = e;
      }),
      new ComponentDependency(
        new IIDHabboFreeFlowChat(),
        (e) => {
          this._freeFlowChat = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDRewardTrackController(),
        (e) => {
          this._rewardTrack = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (e) => {
          this._avatarRenderManager = e;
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
  set disabled(e) {
    this._disabled = e;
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
  addItemWithBitmap(e, t, r = null, a = null, s = null) {
    this._singularController?.addItem(e, t, r, null, null, a, s);
  }
  removeNotificationById(e) {
    if (e != null) {
      this._singularController?.removeNotificationById(e);
    }
  }
  showNotification(e, t = null) {
    let r = t ?? new HabboMap();
    let a = `notification.${e}`;
    if (this.propertyExists(a))
      try {
        let s = JSON.parse(this.getProperty(a));
        for (let [o, d] of Object.entries(s)) r.setProperty(o, d);
      } catch {}
    if (r.getValue("display") === "BUBBLE") {
      let s = this.getNotificationPart(r, e, "message", true);
      let o = this.getNotificationPart(r, e, "linkUrl", false);
      let d = o != null && o.substring(0, 6) === "event:";
      let c = this.getNotificationImageUrl(r, e);
      let f = null;
      if (c.length > 0 && !c.includes("${image.library.url}")) {
        let l = this.assets.getAssetByName(c);
        if (l?.content != null) {
          f = l.content?.clone() ?? null;
          if (f != null) {
            c = "";
          }
        }
      }
      this._singularController?.addItem(
        s,
        NotificationType.INFO,
        f,
        c.length > 0 ? c : null,
        null,
        d ? o.substring(6) : o,
      );
    } else new NotificationPopup(this, e, r);
  }
  getNotificationPart(e, t, r, a) {
    if (e?.hasKey(r)) return String(e.getValue(r) ?? "");
    let s = ["notification", t, r].join(".");
    return this._localization?.hasLocalization(s) || a
      ? (this._localization?.getLocalizationWithParamMap(s, s, e) ?? s)
      : "";
  }
  getNotificationImageUrl(e, t) {
    let r = String(e?.getValue("image") ?? "");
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
