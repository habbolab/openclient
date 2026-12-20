var HabboNotifications = class extends Component {
  static {
    __name(this, "HabboNotifications");
  }
  _productImageUtility = null;
  _petImageUtility = null;
  _disabled = false;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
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
  addSongPlayingNotification(songName, songAuthor) {
    this._singularController?.addSongPlayingNotification(songName, songAuthor);
  }
  addItem(message, notificationType, iconAssetName = null, internalLink = null, extraData = null) {
    let iconBitmap = null;
    if (iconAssetName != null) {
      iconBitmap = this.assets.getAssetByName(iconAssetName)?.content?.clone() ?? null;
    }
    this.addItemWithBitmap(message, notificationType, iconBitmap, internalLink, extraData);
  }
  addItemWithBitmap(message, notificationType, bitmapData = null, internalLink = null, extraData = null) {
    this._singularController?.addItem(message, notificationType, bitmapData, null, null, internalLink, extraData);
  }
  removeNotificationById(notificationId) {
    if (notificationId != null) {
      this._singularController?.removeNotificationById(notificationId);
    }
  }
  showNotification(notificationType, map = null) {
    let parameters = map ?? new HabboMap();
    let propertyKey = `notification.${notificationType}`;
    if (this.propertyExists(propertyKey))
      try {
        let storedParameters = JSON.parse(this.getProperty(propertyKey));
        for (let [parameterKey, parameterValue] of Object.entries(storedParameters))
          parameters.setProperty(parameterKey, parameterValue);
      } catch {}
    if (parameters.getValue("display") === "BUBBLE") {
      let notificationPart = this.getNotificationPart(parameters, notificationType, "message", true);
      let linkUrl = this.getNotificationPart(parameters, notificationType, "linkUrl", false);
      let isEventLink = linkUrl != null && linkUrl.substring(0, 6) === "event:";
      let imageUrl = this.getNotificationImageUrl(parameters, notificationType);
      let imageBitmap = null;
      if (imageUrl.length > 0 && !imageUrl.includes("${image.library.url}")) {
        let imageAsset = this.assets.getAssetByName(imageUrl);
        if (imageAsset?.content != null) {
          imageBitmap = imageAsset.content?.clone() ?? null;
          if (imageBitmap != null) {
            imageUrl = "";
          }
        }
      }
      this._singularController?.addItem(
        notificationPart,
        NotificationType.INFO,
        imageBitmap,
        imageUrl.length > 0 ? imageUrl : null,
        null,
        isEventLink ? linkUrl.substring(6) : linkUrl,
      );
    } else new NotificationPopup(this, notificationType, parameters);
  }
  getNotificationPart(map, notificationType, partName, required) {
    if (map?.hasKey(partName)) return String(map.getValue(partName) ?? "");
    let localizationKey = ["notification", notificationType, partName].join(".");
    return this._localization?.hasLocalization(localizationKey) || required
      ? (this._localization?.getLocalizationWithParamMap(localizationKey, localizationKey, map) ?? localizationKey)
      : "";
  }
  getNotificationImageUrl(map, notificationType) {
    let imageName = String(map?.getValue("image") ?? "");
    return imageName.length > 0
      ? imageName
      : "${image.library.url}notifications/" + notificationType.replace(/\./g, "_") + ".png";
  }
  createLinkEvent(link) {
    this.context.createLinkEvent(link);
  }
  onBuilderMembershipInGrace = __name((event) => {
    this.showNotification("builders_club.membership_in_grace", null);
  }, "onBuilderMembershipInGrace");
  onBuilderMembershipExpired = __name((event) => {
    this.showNotification("builders_club.membership_expired", null);
  }, "onBuilderMembershipExpired");
  onCollectiblesClaimFail = __name((event) => {
    this.addItem(
      this._localization?.getLocalization("collectibles.claiming.failed") ?? "",
      NotificationType.INFO,
      "icon_curator_stamp_large_png",
    );
  }, "onCollectiblesClaimFail");
  onCollectiblesClaimSuccess = __name((event) => {
    this.addItem(
      this._localization?.getLocalization("collectibles.claiming.success") ?? "",
      NotificationType.INFO,
      "icon_curator_stamp_large_png",
    );
  }, "onCollectiblesClaimSuccess");
  onCollectiblesClaimWait = __name((event) => {
    this.addItem(
      this._localization?.getLocalization("collectibles.claiming.wait") ?? "",
      NotificationType.INFO,
      "icon_curator_stamp_large_png",
    );
  }, "onCollectiblesClaimWait");
  onCollectiblesMintFail = __name((event) => {
    this.addItem(
      this._localization?.getLocalization("shop.minting.failed") ?? "",
      NotificationType.INFO,
      "icon_curator_stamp_large_png",
    );
  }, "onCollectiblesMintFail");
  onCollectiblesMintSuccess = __name((event) => {
    this.addItem(
      this._localization?.getLocalization("shop.minting.success") ?? "",
      NotificationType.INFO,
      "icon_curator_stamp_large_png",
    );
  }, "onCollectiblesMintSuccess");
};
