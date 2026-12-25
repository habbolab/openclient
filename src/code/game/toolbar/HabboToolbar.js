var HabboToolbar = class extends Component {
  static {
    __name(this, "HabboToolbar");
  }
  _isInitialized = false;
  _clubDiscountPromoExtension = null;
  _citizenshipVipQuestsPromoExtension = null;
  _citizenshipVipDiscountPromoExtension = null;
  get roomEngine() {
    return this._roomEngine;
  }
  _purseExtension = null;
  _seasonalCurrencyIndicators = null;
  _isAvatarSwitchingAvailable = false;
  _userObjectEventListener = new UserObjectEvent((event) => {
    if (!(event instanceof UserObjectEvent)) return;
    let currentAvatarId = event.getParser().currentAvatarId;
    if (currentAvatarId != null) {
      this.updateAvatarManagement(currentAvatarId, true);
    }
  });
  _avatarManagementStateEventListener = new AvatarManagementStateMessageEvent((event) => {
    if (event instanceof AvatarManagementStateMessageEvent) {
      let { avatarId, available: isAvailable } = event.getParser();
      this.updateAvatarManagement(avatarId, isAvailable);
    }
  });
  updateAvatarManagement(avatarId, isAvatarSwitchingAvailable) {
    if (this._connection != null) {
      sendPendingOutfit(avatarId, this._connection);
    }
    this._isAvatarSwitchingAvailable = isAvatarSwitchingAvailable;
    this._settingsExtension?.setAvatarSwitchingAvailable(isAvatarSwitchingAvailable);
  }
  _settingsExtension = null;
  _videoOfferExtension = null;
  _offerExtension = null;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    context.attachComponent(new HabboPhoneNumber(context, 0, assetLibraryCollection), [new IIDHabboPhoneNumber()]);
    context.attachComponent(new HabboNuxDialogs(context, 0, assetLibraryCollection), [new IIDHabboNuxDialogs()]);
    context.attachComponent(new HabboCampaigns(context, 0, assetLibraryCollection), [new IIDHabboCampaigns()]);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboGroupsManager(),
        (offerGroups) => {
          this._offerGroups = offerGroups;
          if (this._offerGroups) {
            this.updateGroupInvitationsCount(this._offerGroups.unseenGroupInvitationsCount);
          }
        },
        false,
        [
          {
            type: GroupInvitationCountUpdatedEvent.UPDATED,
            callback: __name((event) => {
              if (event instanceof GroupInvitationCountUpdatedEvent) {
                this.updateGroupInvitationsCount(event.count);
              }
            }, "callback"),
          },
        ],
      ),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        false,
        [
          {
            type: RoomEngineEvent.CINEMATIC_CAMERA_CONTROL,
            callback: __name(() => {
              this._purseExtension?.setClubAreaVisible(this._roomEngine?.isCinematicCameraActive ?? false);
              this._extensionView?.refreshVisibility();
            }, "callback"),
          },
        ],
      ),
      new ComponentDependency(new IIDHabboCommunicationManager(), (communicationManager) => {
        this._communicationManager = communicationManager;
      }),
      new ComponentDependency(
        new IIDHabboWindowManager(),
        (windowManager) => {
          this._windowManager = windowManager;
        },
        true,
      ),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (catalog) => {
          this._catalog = catalog;
        },
        true,
        [
          {
            type: CatalogEvent.CATALOG_INITIALIZED,
            callback: __name((...args) => this.onCatalogEvent(...args), "callback"),
          },
          {
            type: CatalogEvent.CATALOG_NOT_READY,
            callback: __name((...args) => this.onCatalogEvent(...args), "callback"),
          },
          {
            type: CatalogEvent.CATALOG_NEW_ITEMS_SHOW,
            callback: __name((...args) => this.onCatalogEvent(...args), "callback"),
          },
          {
            type: CatalogEvent.CATALOG_NEW_ITEMS_HIDE,
            callback: __name((...args) => this.onCatalogEvent(...args), "callback"),
          },
        ],
      ),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(
        new IIDHabboInventory(),
        (inventory) => {
          this._inventory = inventory;
        },
        false,
        [
          {
            type: HabboUnseenItemsUpdatedEvent.UNSEEN_ITEMS_CHANGED,
            callback: __name((...args) => this.onUnseenItemsUpdate(...args), "callback"),
          },
          {
            type: HabboInventoryHabboClubEvent.HABBO_CLUB_CHANGED,
            callback: __name((...args) => this.onClubChanged(...args), "callback"),
          },
        ],
      ),
      new ComponentDependency(new IIDHabboSoundManager(), (soundManager) => {
        this._soundManager = soundManager;
      }),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (sessionDataManager) => {
          this._sessionDataManager = sessionDataManager;
        },
        true,
        [
          {
            type: PerksUpdatedEvent.PERKS_UPDATED,
            callback: __name((...args) => this.onPerksUpdated(...args), "callback"),
          },
        ],
      ),
      new ComponentDependency(
        new IIDHabboHelp(),
        (habboHelp) => {
          this._habboHelp = habboHelp;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboFreeFlowChat(), (freeFlowChat) => {
        this._freeFlowChat = freeFlowChat;
      }),
      new ComponentDependency(
        new IIDHabboRoomUI(),
        (roomUI) => {
          this._roomUI = roomUI;
        },
        false,
      ),
      new ComponentDependency(new IIDAvatarRenderManager(), (avatarRenderManager) => {
        this._avatarRenderManager = avatarRenderManager;
      }),
      new ComponentDependency(
        new IIDHabboQuestEngine(),
        (questEngine) => {
          this._questEngine = questEngine;
        },
        false,
        [
          {
            type: UnseenAchievementsCountUpdateEvent.TYPE,
            callback: __name((...args) => this.onUnseenAchievementsCountUpdate(...args), "callback"),
          },
          {
            type: UnseenDailyTasksCountUpdateEvent.TYPE,
            callback: __name((...args) => this.onUnseenDailyTasksCountUpdate(...args), "callback"),
          },
          {
            type: UnseenRewardTrackRewardsCountUpdateEvent.TYPE,
            callback: __name((...args) => this.onUnseenRewardTrackRewardsCountUpdate(...args), "callback"),
          },
        ],
      ),
      new ComponentDependency(
        new IIDHabboMessenger(),
        (messenger) => {
          this._messenger = messenger;
        },
        false,
        [
          {
            type: MiniMailMessageEvent.NEW_MESSAGE_NOTIFICATION,
            callback: __name((...args) => this.onMiniMailUpdate(...args), "callback"),
          },
          {
            type: MiniMailMessageEvent.UNREAD,
            callback: __name((...args) => this.onMiniMailUpdate(...args), "callback"),
          },
          {
            type: HabboUnseenItemsUpdatedEvent.UNSEEN_ITEMS_CHANGED,
            callback: __name((...args) => this.onUnseenItemsUpdate(...args), "callback"),
          },
        ],
      ),
      new ComponentDependency(new IIDHabboGroupForumController(), null, false, [
        {
          type: UnseenForumsCountUpdatedEvent.TYPE,
          callback: __name((...args) => this.onUnseenForumsCountUpdate(...args), "callback"),
        },
      ]),
      new ComponentDependency(new IIDHabboNavigator(), (navigator) => {
        this._navigator = navigator;
      }),
      new ComponentDependency(new IIDHabboNewNavigator(), (habboNewNavigator) => {
        this._habboNewNavigator = habboNewNavigator;
      }),
      new ComponentDependency(
        new IIDHabboUserDefinedRoomEvents(),
        (roomEvents) => {
          this._roomEvents = roomEvents;
        },
        false,
        [
          {
            type: WiredMenuEvent.WIRED_MENU_BUTTON_PREFERENCE_CHANGED,
            callback: __name((...args) => this.onWiredMenuEvent(...args), "callback"),
          },
        ],
      ),
    ]);
  }
  initComponent() {
    this._connection = this._communicationManager?.connection ?? null;
    this._userRightsListener ??= (event) => {
      this.onUserRights(event);
    };
    this.onShowClientPromo ??= (event) => {
      this.showClientPromo(event);
    };
    this.onShowOwnRoomPromo ??= (event) => {
      this.showOwnRoomPromo(event);
    };
    this._removeDimmerListener ??= (event) => {
      this.onRemoveDimmer(event);
    };
    if (this._communicationManager != null) {
      this._communicationManager.addHabboConnectionMessageEvent(this._userObjectEventListener);
      this._communicationManager.addHabboConnectionMessageEvent(this._avatarManagementStateEventListener);
      this._communicationManager.addHabboConnectionMessageEvent(new UserRightsMessageEvent(this._userRightsListener));
    }
    if (this._windowManager == null) return;
    this._bottomBackgroundBorder = new BottomBackgroundBorder(this);
    this._view = new BottomBarLeft(this, this._windowManager, this.assets, this.events);
    this._view.window.visible = false;
    if (this._offerGroups) {
      this.updateGroupInvitationsCount(this._offerGroups.unseenGroupInvitationsCount);
    }
    this.initRoomEnterEffect();
    this._extensionView = new ExtensionView(this._windowManager, this);
    let property = this.getProperty("new.user.wing");
    if (property !== "") {
      let clientPromoDelay = this.getInteger("new.user.promo.delay", 10) * 1e3;
      if (clientPromoDelay > 0 && this._clientPromoTimer == null) {
        this._clientPromoTimer = new Timer(clientPromoDelay, 1);
        this._clientPromoTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onShowClientPromo);
        this._clientPromoTimer.start();
      }
      if (
        property === NewUserPromoTypeEnum.SOCIAL ||
        property === NewUserPromoTypeEnum.QUEST ||
        property === NewUserPromoTypeEnum.GROUP ||
        property === NewUserPromoTypeEnum.GAME
      ) {
        let ownRoomPromoDelay = this.getInteger("new.user.promo.room.delay", 180) * 1e3;
        if (ownRoomPromoDelay > 0 && this._ownRoomPromoTimer == null) {
          this._ownRoomPromoTimer = new Timer(ownRoomPromoDelay, 1);
          this._ownRoomPromoTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onShowOwnRoomPromo);
          this._ownRoomPromoTimer.start();
        }
      }
    }
  }
  dispose() {
    this._isInitialized = false;
    this._connection = null;
    this.destroyClientPromoTimer();
    this.destroyDimmerTimer();
    this.destroyOwnRoomPromoTimer();
    this._extensionView?.dispose();
    this._extensionView = null;
    this._bottomBackgroundBorder?.dispose();
    this._bottomBackgroundBorder = null;
    this._view?.dispose();
    this._view = null;
    this._clubDiscountPromoExtension?.dispose();
    this._clubDiscountPromoExtension = null;
    this._citizenshipVipQuestsPromoExtension?.dispose();
    this._citizenshipVipQuestsPromoExtension = null;
    this._citizenshipVipDiscountPromoExtension?.dispose();
    this._citizenshipVipDiscountPromoExtension = null;
    this._purseExtension?.dispose();
    this._purseExtension = null;
    if (this._seasonalCurrencyIndicators != null)
      for (let seasonalCurrencyIndicator of this._seasonalCurrencyIndicators) seasonalCurrencyIndicator.dispose();
    this._seasonalCurrencyIndicators = null;
    this._communicationManager?.removeHabboConnectionMessageEvent(this._userObjectEventListener);
    this._communicationManager?.removeHabboConnectionMessageEvent(this._avatarManagementStateEventListener);
    this._settingsExtension?.dispose();
    this._settingsExtension = null;
    this._videoOfferExtension?.dispose();
    this._videoOfferExtension = null;
    this._offerExtension?.dispose();
    this._offerExtension = null;
    this._communicationManager = null;
    this._windowManager = null;
    this._catalog = null;
    this._messenger = null;
    this._navigator = null;
    this._habboNewNavigator = null;
    this._roomEvents = null;
    this._localization = null;
    this._inventory = null;
    this._soundManager = null;
    this._sessionDataManager = null;
    this._habboHelp = null;
    this._avatarRenderManager = null;
    this._questEngine = null;
    this._freeFlowChat = null;
    this._roomUI = null;
    super.dispose();
  }
  get events() {
    return super.events;
  }
  get windowManager() {
    if (this._windowManager == null) throw new Error("Window manager is not available.");
    return this._windowManager;
  }
  get communicationManager() {
    if (this._communicationManager == null) throw new Error("Communication manager is not available.");
    return this._communicationManager;
  }
  get connection() {
    return this._connection;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get avatarRenderManager_() {
    return this._avatarRenderManager;
  }
  get catalog() {
    return this._catalog;
  }
  get navigator() {
    return this._habboNewNavigator?.legacyNavigator ?? this._navigator;
  }
  get questEngine() {
    return this._questEngine;
  }
  get freeFlowChat() {
    return this._freeFlowChat;
  }
  get roomUI() {
    return this._roomUI;
  }
  get inventory() {
    return this._inventory;
  }
  get localization() {
    return this._localization;
  }
  get messenger() {
    return this._messenger;
  }
  get roomEvents() {
    return this._roomEvents;
  }
  get extensionView() {
    return this._extensionView;
  }
  get soundManager() {
    return this._soundManager;
  }
  getIconLocation(iconType) {
    return iconType === HabboToolbarIconEnum.EXT_GROUP
      ? (this._extensionView?.getIconLocation(iconType) ?? null)
      : (this._view?.getIconLocation(iconType) ?? this._purseExtension?.getIconLocation(iconType) ?? null);
  }
  getIcon(iconType) {
    return iconType === HabboToolbarIconEnum.EXT_GROUP
      ? (this._extensionView?.getIcon(iconType) ?? null)
      : (this._view?.geIcon(iconType) ?? this._purseExtension?.getIcon(iconType) ?? null);
  }
  setToolbarState(toolbarState) {
    if (this._extensionView != null) {
      this._extensionView.landingView = toolbarState === HabboToolbarEnum.TOOLBAR_STATE_HOTEL_VIEW;
      this.showExtensions(toolbarState !== HabboToolbarEnum.TOOLBAR_STATE_HIDDEN);
    }
    this._view?.setToolbarState(toolbarState);
    if (this._view != null) {
      this._view.window.visible = true;
    }
    if (this._habboHelp != null) {
      this._habboHelp.outsideRoom = toolbarState !== HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW;
    }
    this.events.dispatchEvent?.(new HabboToolbarEvent(HabboToolbarEvent.RESIZED));
  }
  getToolbarState() {
    return this._view?.getToolbarState() ?? "";
  }
  setIconBitmap(iconType, bitmapData) {
    this._view?.setIconBitmap(iconType, bitmapData);
  }
  getRect() {
    return this._view != null ? this._view.window.rectangle : new FlashRectangle();
  }
  setIconVisibility(iconName, visible) {
    this._view?.iconVisibility(iconName, visible);
  }
  toggleWindowVisibility(iconName) {
    let iconId = HabboToolbarIconEnum[iconName];
    let habboToolbarEvent = new HabboToolbarEvent(
      iconId === HabboToolbarIconEnum.CAMERA ? HabboToolbarEvent.CAMERA_TOGGLE : HabboToolbarEvent.TOOLBAR_CLICK,
    );
    habboToolbarEvent.iconId = iconId;
    habboToolbarEvent.iconName =
      iconId === HabboToolbarIconEnum.CAMERA ? HabboToolbarEvent.CAMERA_LAUNCH_ORIGIN_TOOLBAR : iconName;
    this.events.dispatchEvent?.(habboToolbarEvent);
    if (this._connection != null) {
      this._connection.send(new EventLogMessageComposer("Toolbar", iconName, "client.toolbar.clicked"));
    }
  }
  set onDuty(event) {
    if (this._view != null) {
      this._view.onDuty = event;
    }
  }
  get toolbarAreaWidth() {
    return this._view?.getToolbarAreaWidth() ?? 0;
  }
  refreshPurseAreaIndicators() {
    this._purseExtension?.refreshIndicators();
  }
  toggleSettingVisibility() {
    if (this._settingsExtension?.window != null) {
      this._settingsExtension.window.visible = !this._settingsExtension.window.visible;
      this._extensionView?.refreshItemWindow();
    }
  }
  createTransitionToIcon(iconType, bitmapData, startX, startY) {
    return this._view != null && !this._view.disposed
      ? this._view.animateToIcon(iconType, bitmapData, startX, startY)
      : (bitmapData?.dispose(), null);
  }
  createAndAttachDimmerWindow(windowModel) {
    if (!RoomEnterEffect.isRunning()) return;
    let window = this.windowManager.createWindow(
      ToolbarDisplayExtensionIds.TOOLBAR_DIMMER,
      "",
      0,
      0,
      0,
      new FlashRectangle(0, 0, windowModel.width, windowModel.height),
      null,
      0,
    );
    if (window != null) {
      window.color = 0;
      window.blend = 0.3;
      windowModel.addChild(window);
      windowModel.invalidate();
    }
  }
  removeDimmer(windowModel) {
    let toolbarDimmer = windowModel.findChildByName("toolbar_dimmer");
    if (toolbarDimmer != null) {
      windowModel.removeChild(toolbarDimmer);
      windowModel.invalidate();
      this.windowManager.destroy(toolbarDimmer);
    }
  }
  reboot() {
    this.context.reboot?.();
  }
  onPerksUpdated = __name((event) => {
    if (this._extensionView != null && !this._isInitialized) {
      this.initPurseAreaExtension();
      this.initSeasonalCurrencyExtension();
      this.initVipExtendExtension();
      this.initCitizenshipVipExtendExtension();
      this.initCitizenshipVipQuestsExtension();
      this.initVideoOfferExtension();
      this.initOfferExtension();
      this.initSettingsExtension();
      this._isInitialized = true;
    }
  }, "onPerksUpdated");
  onCatalogEvent = __name((event) => {
    this._view?.onCatalogEvent(event);
  }, "onCatalogEvent");
  onWiredMenuEvent = __name((event) => {
    this._view?.onWiredMenuEvent(event);
  }, "onWiredMenuEvent");
  onUserRights = __name((event) => {
    if (this._videoOfferExtension == null) {
      this.initVideoOfferExtension();
    }
  }, "onUserRights");
  showClientPromo = __name((event) => {
    this.destroyClientPromoTimer();
    let property = this.getProperty("new.user.wing");
    let localizationKey = "";
    let iconType = "";
    let alignment = WelcomeScreenAlignmentEnum.LEFT;
    let toolbarWindowId = null;
    switch (property) {
      case NewUserPromoTypeEnum.SOCIAL:
        localizationKey = "new.user.promo.social";
        iconType = HabboToolbarIconEnum.NAVIGATOR;
        toolbarWindowId = "NAVIGATOR";
        break;
      case NewUserPromoTypeEnum.GROUP:
        localizationKey = "new.user.promo.group";
        iconType = HabboToolbarIconEnum.EXT_GROUP;
        alignment = WelcomeScreenAlignmentEnum.RIGHT;
        break;
      case NewUserPromoTypeEnum.QUEST:
        localizationKey = "new.user.promo.quest";
        iconType = HabboToolbarIconEnum.PROGRESSION;
        toolbarWindowId = "QUESTS";
        break;
      case NewUserPromoTypeEnum.GAME:
        localizationKey = "new.user.promo.game";
        iconType = HabboToolbarIconEnum.GAMES;
        toolbarWindowId = "GAMES";
        break;
      default:
        return;
    }
    if (this.getIconLocation(iconType) != null) {
      this._habboHelp?.showWelcomeScreen(iconType, localizationKey, alignment, toolbarWindowId);
    }
  }, "showClientPromo");
  showOwnRoomPromo = __name((event) => {
    this.destroyOwnRoomPromoTimer();
    this._habboHelp?.showWelcomeScreen(
      HabboToolbarIconEnum.NAVIGATOR,
      "new.user.promo.room",
      WelcomeScreenAlignmentEnum.LEFT,
      "NAVIGATOR_ME_TAB",
    );
  }, "showOwnRoomPromo");
  initRoomEnterEffect() {
    if (this.isNewIdentity() && this.getBoolean("room.enter.effect.enabled")) {
      let effectDelay = this.getInteger("room.enter.effect.delay", 4e3);
      let effectDuration = this.getInteger("room.enter.effect.duration", 2e3);
      RoomEnterEffect.init(effectDelay, effectDuration);
      if (this._view != null) {
        this.createAndAttachDimmerWindow(this._view.window);
      }
      if (this._removeDimmerTimer == null) {
        this._removeDimmerTimer = new Timer(effectDelay + effectDuration, 1);
        this._removeDimmerTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this._removeDimmerListener);
        this._removeDimmerTimer.start();
      }
    }
  }
  onRemoveDimmer = __name((event) => {
    this.destroyDimmerTimer();
    if (this._view != null) {
      this.removeDimmer(this._view.window);
    }
    this._extensionView?.removeDimmers();
  }, "onRemoveDimmer");
  onMiniMailUpdate = __name((event) => {
    if (!(this._messenger == null || this._view == null)) {
      this._view.unseenMiniMailMessageCount = this._messenger.getOnlineIndicatorPreference();
      this._view.memenu.unseenMinimailsCount = this._messenger.getOnlineIndicatorPreference();
      this._view.setUnseenItemCount(HabboToolbarIconEnum.MEMENU, this._view.unseenMeMenuCount);
    }
  }, "onMiniMailUpdate");
  updateGroupInvitationsCount(count) {
    if (this._view != null) {
      this._view.unseenGroupInvitationsCount = this._view.memenu.unseenGroupInvitationsCount = count;
      this._view.setUnseenItemCount(HabboToolbarIconEnum.MEMENU, this._view.unseenMeMenuCount);
    }
  }
  onUnseenAchievementsCountUpdate = __name((event) => {
    if (this._view != null) {
      this._view.unseenAchievementCount = event.count;
      this._view.progmenu.unseenAchievementsCount = event.count;
      this._view.setUnseenItemCount(HabboToolbarIconEnum.PROGRESSION, this._view.unseenProgMenuCount);
    }
  }, "onUnseenAchievementsCountUpdate");
  onUnseenDailyTasksCountUpdate = __name((event) => {
    if (this._view != null) {
      this._view.unseenDailyTasksCount = event.count;
      this._view.progmenu.unseenDailyTaskCount = event.count;
      this._view.setUnseenItemCount(HabboToolbarIconEnum.PROGRESSION, this._view.unseenProgMenuCount);
    }
  }, "onUnseenDailyTasksCountUpdate");
  onUnseenRewardTrackRewardsCountUpdate(unseenRewardTrackRewardsCountUpdateEvent) {
    if (this._view != null) {
      this._view.unseenRewardTrackRewardsCount = unseenRewardTrackRewardsCountUpdateEvent.count;
      this._view.progmenu.unseenRewardTrackRewardsCounts = unseenRewardTrackRewardsCountUpdateEvent.trackCounts;
      this._view.setUnseenItemCount(HabboToolbarIconEnum.PROGRESSION, this._view.unseenProgMenuCount);
    }
  }
  onUnseenForumsCountUpdate(event) {
    if (this._view != null) {
      this._view.unseenForumsCount = event.unseenForumsCount;
      this._view.memenu.unseenForumsCount = event.unseenForumsCount;
      this._view.setUnseenItemCount(HabboToolbarIconEnum.MEMENU, this._view.unseenMeMenuCount);
    }
  }
  onUnseenItemsUpdate = __name((event) => {
    this._view?.setUnseenItemCount(HabboToolbarIconEnum.INVENTORY, event.inventoryCount);
    this._view?.setUnseenItemCount(HabboToolbarIconEnum.GAMES, event.getCategoryCount(UnseenItemCategoryEnum.GAMES));
  }, "onUnseenItemsUpdate");
  onClubChanged = __name((event) => {
    this._purseExtension?.clubArea.onClubChanged(event);
    this._citizenshipVipDiscountPromoExtension?.onClubChanged(event);
    this._videoOfferExtension?.onClubChanged(event);
    this._clubDiscountPromoExtension?.onClubChanged(event);
  }, "onClubChanged");
  showExtensions(visible) {
    if (this._extensionView != null) {
      this._extensionView.visible = visible;
    }
  }
  initOfferExtension() {
    let showUi = !this.isNewIdentity() || !this.getBoolean("new.identity.hide.ui");
    if (
      this._offerExtension == null &&
      this.getBoolean("offers.enabled") &&
      showUi &&
      !this.getBoolean("offers.habboclub.enabled") &&
      this._windowManager != null &&
      this._catalog != null
    ) {
      this._offerExtension = new OfferExtension(this, this._windowManager, this.assets, this._catalog);
    }
  }
  initPurseAreaExtension() {
    if (this._purseExtension == null && this._catalog != null) {
      this._purseExtension = new PurseAreaExtension(this, this._catalog);
      this._purseExtension.clubArea.onClubChanged();
    }
  }
  initSettingsExtension() {
    if (this._settingsExtension == null) {
      this._settingsExtension = new SettingsExtension(this);
      this._settingsExtension.setAvatarSwitchingAvailable(this._isAvatarSwitchingAvailable);
    }
  }
  initSeasonalCurrencyExtension() {
    if (
      this._seasonalCurrencyIndicators != null ||
      !this.getBoolean("seasonalcurrencyindicator.enabled") ||
      this._windowManager == null ||
      this._catalog == null ||
      this._localization == null
    )
      return;
    let seasonalCurrencyTypes = this.getSeasonalCurrencyTypes();
    this._seasonalCurrencyIndicators = [];
    for (let i = 0; i < seasonalCurrencyTypes.length; i++) {
      let seasonalCurrencyType = seasonalCurrencyTypes[i];
      let seasonalCurrencyIndicator = new SeasonalCurrencyIndicator(
        this,
        this._windowManager,
        this.assets,
        this._catalog,
        this._localization,
        seasonalCurrencyType,
        ExtensionFixedSlotsEnum.SLOT_SEASONAL_CURRENCY + i,
      );
      let purseEvent = new PurseEvent(
        PurseEvent.ACTIVITY_POINT_BALANCE,
        this._catalog.getPurse().getActivityPointsForType(seasonalCurrencyType),
        seasonalCurrencyType,
      );
      seasonalCurrencyIndicator.onBalance(purseEvent);
      this._seasonalCurrencyIndicators.push(seasonalCurrencyIndicator);
    }
  }
  getSeasonalCurrencyTypes() {
    let seasonalCurrencyTypes = [];
    let property = this.getProperty("seasonalcurrencyindicator.active");
    if (property == null || property === "") return seasonalCurrencyTypes;
    let entries = property.split(",");
    for (let entry of entries) {
      let trimmed = entry.replace(/^\s+|\s+$/g, "");
      if (trimmed === "") continue;
      let parsed = Number(trimmed);
      if (Number.isNaN(parsed)) continue;
      let currencyType = Math.trunc(parsed);
      if (!seasonalCurrencyTypes.includes(currencyType)) {
        seasonalCurrencyTypes.push(currencyType);
      }
    }
    return seasonalCurrencyTypes;
  }
  initVipExtendExtension() {
    if (this._clubDiscountPromoExtension == null && this.getBoolean("club.membership.extend.vip.promotion.enabled")) {
      this._clubDiscountPromoExtension = new ClubDiscountPromoExtension(this);
    }
  }
  initCitizenshipVipQuestsExtension() {
    if (
      this._citizenshipVipQuestsPromoExtension == null &&
      this.getBoolean("citizenship.vip.quest.promotion.enabled") &&
      this._windowManager != null &&
      this._localization != null &&
      this._connection != null
    ) {
      this._citizenshipVipQuestsPromoExtension = new CitizenshipVipQuestsPromoExtension(
        this,
        this._windowManager,
        this.assets,
        this.events,
        this._localization,
        this._connection,
      );
    }
  }
  initCitizenshipVipExtendExtension() {
    if (
      this._citizenshipVipDiscountPromoExtension == null &&
      this.getBoolean("club.membership.extend.vip.promotion.enabled")
    ) {
      this._citizenshipVipDiscountPromoExtension = new CitizenshipVipDiscountPromoExtension(this);
    }
  }
  initVideoOfferExtension() {
    let showUi = !this.isNewIdentity() || !this.getBoolean("new.identity.hide.ui");
    if (
      this._videoOfferExtension == null &&
      this._catalog?.videoOffers.enabled === true &&
      this.getBoolean("toolbar.extension.video.promo.enabled") &&
      showUi
    ) {
      this._videoOfferExtension = new VideoOfferExtension(this);
    }
  }
  destroyDimmerTimer() {
    if (this._removeDimmerTimer != null) {
      if (this._removeDimmerListener != null) {
        this._removeDimmerTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this._removeDimmerListener);
      }
      this._removeDimmerTimer.stop();
      this._removeDimmerTimer = null;
    }
  }
  destroyClientPromoTimer() {
    if (this._clientPromoTimer != null) {
      if (this.onShowClientPromo != null) {
        this._clientPromoTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onShowClientPromo);
      }
      this._clientPromoTimer.stop();
      this._clientPromoTimer = null;
    }
  }
  destroyOwnRoomPromoTimer() {
    if (this._ownRoomPromoTimer != null) {
      if (this.onShowOwnRoomPromo != null) {
        this._ownRoomPromoTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onShowOwnRoomPromo);
      }
      this._ownRoomPromoTimer.stop();
      this._ownRoomPromoTimer = null;
    }
  }
  isNewIdentity() {
    return this.getInteger("new.identity", 0) > 0;
  }
};
