var RoomUI = class RoomUI extends Component {
  static {
    __name(this, "RoomUI");
  }
  static _reuseRoomDesktopWidgetTypes = [
    RoomWidgetEnum.INFOSTAND_WIDGET,
    RoomWidgetEnum.CHAT_INPUT_WIDGET,
    RoomWidgetEnum.ME_MENU_WIDGET,
    RoomWidgetEnum.EXTERNAL_IMAGE,
    RoomWidgetEnum.CAMERA,
    RoomWidgetEnum.ROOM_TOOLS,
    RoomWidgetEnum.FURNITURE_CONTEXT_MENU,
  ];
  _roomWidgetFactory;
  _desktop = null;
  _reusableDesktopWidgets = {};
  _userChooserState = RoomDesktop.WIDGET_STATE_UNDEFINED;
  _interstitialShowing = false;
  _desktopRoomId = 0;
  _freeFlowChatAttached = false;
  _isInRoom = false;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
    this._roomWidgetFactory = new RoomWidgetFactory(this);
    this.registerUpdateReceiver(this, 0);
  }
  get chatContainer() {
    return this._desktop?.layoutManager?.getChatContainer() ?? null;
  }
  get desktop() {
    return this._desktop;
  }
  get dependencies() {
    let e = __name((l) => this.roomEngineEventHandler(l), "roomEngineEventHandlerCallback");
    let t = __name((l) => this.roomEventHandler(l), "roomEventHandlerCallback");
    let r = __name((l) => this.furnitureLabelEventHandler(l), "furnitureLabelEventHandlerCallback");
    let a = __name((l) => this.roomObjectEventHandler(l), "roomObjectEventHandlerCallback");
    let s = __name((l) => this.roomSessionStateEventHandler(l), "roomSessionStateEventHandlerCallback");
    let o = __name((l) => this.roomSessionEventHandler(l), "roomSessionEventHandlerCallback");
    let d = __name((l) => this.roomSessionDialogEventHandler(l), "roomSessionDialogEventHandlerCallback");
    let c = __name((l) => this.sessionDataEventHandler(l), "friendBarEventHandlerCallback");
    let f = __name((l) => this.friendBarEventHandler(l), "_ie9b9c9b8bedeab");
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (l) => {
        this._windowManager = l;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (l) => {
          this._roomEngine = l;
        },
        true,
        [
          { type: RoomEngineEvent.ROOM_ENGINE_INITIALIZED, callback: e },
          { type: RoomEngineEvent.ROOM_INITIALIZED, callback: t },
          { type: RoomEngineEvent.ROOM_OBJECTS_INITIALIZED, callback: e },
          { type: RoomEngineEvent.ROOM_DISPOSED, callback: t },
          { type: RoomEngineEvent.ROOM_ENGINE_NORMAL_MODE, callback: e },
          { type: RoomEngineEvent.ROOM_ENGINE_GAME_MODE, callback: e },
          { type: RoomEngineEvent.ROOM_ENTRANCE_AFTER_SPECTATE, callback: t },
          { type: RoomEngineRoomColorEvent.ROOM_COLOR, callback: t },
          { type: RoomEngineZoomEvent.ROOM_ZOOM, callback: t },
          { type: RoomEngineHSLColorEnableEvent.ROOM_BACKGROUND_COLOR, callback: t },
          { type: RoomEngineDimmerStateEvent.DIMMER_STATE, callback: t },
          { type: RoomEngineObjectEvent.SELECTED, callback: a },
          { type: RoomEngineObjectEvent.DESELECTED, callback: a },
          { type: RoomEngineObjectEvent.ADDED, callback: a },
          { type: RoomEngineFurnitureLabelEvent.FURNITURE_LABEL_UPDATED, callback: r },
          { type: RoomEngineObjectEvent.REMOVED, callback: a },
          { type: RoomEngineObjectEvent.PLACED, callback: a },
          { type: RoomEngineObjectEvent.REQUEST_MOVE, callback: a },
          { type: RoomEngineObjectEvent.REQUEST_ROTATE, callback: a },
          { type: RoomEngineObjectEvent.REQUEST_PICKUP, callback: a },
          { type: RoomEngineObjectEvent.MOUSE_ENTER, callback: a },
          { type: RoomEngineObjectEvent.MOUSE_LEAVE, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_OPEN_FURNI_CONTEXT_MENU, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_CLOSE_FURNI_CONTEXT_MENU, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_CREDITFURNI, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_STICKIE, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_PRESENT, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_TROPHY, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_TEASER, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_ECOTRONBOX, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_PLACEHOLDER, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_DIMMER, callback: a },
          { type: RoomEngineToWidgetEvent.REMOVE_DIMMER, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_CLOTHING_CHANGE, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_PLAYLIST_EDITOR, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_MANNEQUIN, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_BACKGROUND_COLOR, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_AREA_HIDE, callback: a },
          { type: RoomEngineAreaHideStateWidgetEvent.UPDATE_STATE_AREA_HIDE, callback: a },
          { type: RoomEngineUseProductEvent.USE_PRODUCT_FROM_INVENTORY, callback: a },
          { type: RoomEngineUseProductEvent.USE_PRODUCT_FROM_ROOM, callback: a },
          { type: RoomEngineSoundMachineEvent.JUKEBOX_DISPOSE, callback: a },
          { type: RoomEngineRoomAdEvent.FURNI_CLICK, callback: a },
          { type: RoomEngineRoomAdEvent.FURNI_DOUBLE_CLICK, callback: a },
          { type: RoomEngineRoomAdEvent.TOOLTIP_SHOW, callback: a },
          { type: RoomEngineRoomAdEvent.TOOLTIP_HIDE, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_ENGRAVING, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_BADGE_DISPLAY_ENGRAVING, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_FAILED, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_FRIEND_FURNITURE_ENGRAVING, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_HIGH_SCORE_DISPLAY, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_HIDE_HIGH_SCORE_DISPLAY, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_INTERNAL_LINK, callback: a },
          { type: RoomEngineToWidgetEvent.REQUEST_ROOM_LINK, callback: a },
        ],
      ),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (l) => {
          this._roomSessionManager = l;
        },
        true,
        [
          { type: RoomSessionEvent.CREATED, callback: s },
          { type: RoomSessionEvent.STARTED, callback: s },
          { type: RoomSessionEvent.ENDED, callback: s },
          { type: RoomSessionEvent.SESSION_ROOM_DATA, callback: s },
          { type: RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT, callback: o },
          { type: RoomSessionChatEvent.ROOM_SESSION_FLOODCONTROL_EVENT, callback: o },
          { type: RoomSessionUserBadgesEvent.USER_BADGES, callback: o },
          { type: RoomSessionDoorbellEvent.DOORBELL, callback: o },
          { type: RoomSessionDoorbellEvent.REJECTED, callback: o },
          { type: RoomSessionDoorbellEvent.ACCEPTED, callback: o },
          { type: RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED, callback: o },
          { type: RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_REQUESTED, callback: o },
          { type: RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_RESULT, callback: o },
          { type: RoomSessionQueueEvent.QUEUE_STATUS, callback: o },
          { type: RoomSessionPollEvent.CONTENT, callback: o },
          { type: RoomSessionPollEvent.ERROR, callback: o },
          { type: RoomSessionPollEvent.OFFER, callback: o },
          { type: RoomSessionWordQuizEvent.QUESTION_ANSWERED, callback: o },
          { type: RoomSessionWordQuizEvent.FINISHED, callback: o },
          { type: RoomSessionWordQuizEvent.NEW_QUESTION, callback: o },
          { type: RoomSessionDimmerPresetsEvent.ROOM_DIMMER_PRESETS, callback: o },
          { type: RoomSessionFriendRequestEvent.FRIEND_REQUEST, callback: o },
          { type: RoomSessionUserDataUpdateEvent.USER_DATA_UPDATED, callback: o },
          { type: RoomSessionDanceEvent.DANCE, callback: o },
          { type: RoomSessionErrorMessageEvent.MAX_NUMBER_OF_PETS, callback: d },
          { type: RoomSessionErrorMessageEvent.MAX_NUMBER_OF_OWN_PETS, callback: d },
          { type: RoomSessionErrorMessageEvent.KICKED_BY_OWNER, callback: d },
          { type: RoomSessionErrorMessageEvent.PETS_FORBIDDEN_IN_HOTEL, callback: d },
          { type: RoomSessionErrorMessageEvent.PETS_FORBIDDEN_IN_FLAT, callback: d },
          { type: RoomSessionErrorMessageEvent.NO_FREE_TILES_FOR_PET, callback: d },
          { type: RoomSessionErrorMessageEvent.SELECTED_TILE_NOT_FREE_FOR_PET, callback: d },
          { type: RoomSessionErrorMessageEvent.BOTS_FORBIDDEN_IN_HOTEL, callback: d },
          { type: RoomSessionErrorMessageEvent.BOTS_FORBIDDEN_IN_FLAT, callback: d },
          { type: RoomSessionErrorMessageEvent.BOT_LIMIT_REACHED, callback: d },
          { type: RoomSessionErrorMessageEvent.SELECTED_TILE_NOT_FREE_FOR_BOT, callback: d },
          { type: RoomSessionErrorMessageEvent.BOT_NAME_NOT_ACCEPTED, callback: d },
        ],
      ),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (l) => {
          this._sessionDataManager = l;
        },
        false,
        [
          { type: PerksUpdatedEvent.PERKS_UPDATED, callback: c },
          { type: SessionDataPreferencesEvent.UPDATED, callback: c },
          { type: SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED, callback: c },
          { type: UserNameUpdateEvent.NAME_UPDATE, callback: c },
        ],
      ),
      new ComponentDependency(new IIDHabboFriendList(), (l) => {
        this._friendList = l;
      }),
      new ComponentDependency(new IIDAvatarRenderManager(), (l) => {
        this._avatarRenderManager = l;
      }),
      new ComponentDependency(new IIDHabboInventory(), (l) => {
        this._inventory = l;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (l) => {
        this._toolbar = l;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (l) => {
        this._navigator = l;
      }),
      new ComponentDependency(new IIDHabboNewNavigator(), (l) => {
        this._habboNewNavigator = l;
      }),
      new ComponentDependency(new IIDHabboGroupsManager(), (l) => {
        this._habboGroupsManager = l;
      }),
      new ComponentDependency(new IIDHabboAvatarEditor(), (l) => {
        this._avatarEditor = l;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (l) => {
        this._catalog = l;
      }),
      new ComponentDependency(new IIDHabbiconController(), (l) => {
        this._roomUseIconListener ??= (b) => this.onRoomUseHabbicon(b);
        this._habbiconController?.removeEventListener(
          HabbiconControllerEvent.ROOM_USE_HABBICON,
          this._roomUseIconListener,
        );
        this._habbiconController = l;
        if (this._habbiconController != null && this.getBoolean("habbicons.enabled")) {
          this._habbiconController.addEventListener(
            HabbiconControllerEvent.ROOM_USE_HABBICON,
            this._roomUseIconListener,
          );
        }
      }),
      new ComponentDependency(
        new IIDHabboAdManager(),
        (l) => {
          this._adManager = l;
        },
        false,
        [
          {
            type: InterstitialEvent.INTERSTITIAL_NOT_SHOWN,
            callback: __name((l) => this.interstitialNotAvailableEventHandler(l), "callback"),
          },
          {
            type: InterstitialEvent.INTERSTITIAL_COMPLETE,
            callback: __name((l) => this.interstitialCompleteEventHandler(l), "callback"),
          },
          {
            type: InterstitialEvent.INTERSTITIAL_SHOW,
            callback: __name((l) => this.interstitialShowEventHandler(l), "callback"),
          },
          { type: AdEvent.ROOM_AD_SHOW, callback: __name((l) => this.adEventHandler(l), "callback") },
        ],
      ),
      new ComponentDependency(new IIDHabboLocalizationManager(), (l) => {
        this._localization = l;
      }),
      new ComponentDependency(new IIDHabboHelp(), (l) => {
        this._habboHelp = l;
      }),
      new ComponentDependency(new IIDHabboModeration(), (l) => {
        this._moderation = l;
      }),
      new ComponentDependency(new IIDHabboSoundManager(), (l) => {
        this._soundManager = l;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (l) => {
        this._communication = l;
      }),
      new ComponentDependency(new IIDWiredMenuController(), (l) => {
        this._wiredMenu = l;
        if (this._desktop != null) {
          this._desktop.wiredMenu = this._wiredMenu;
        }
      }),
      new ComponentDependency(new IIDHabboUserDefinedRoomEvents(), (l) => {
        this._userDefinedRoomEvents = l;
      }),
      new ComponentDependency(new IIDHabboTracking(), (l) => {
        this._habboTracking = l;
      }),
      new ComponentDependency(
        new IIDHabboGameManager(),
        (l) => {
          this._gameManager = l;
        },
        false,
        [{ type: GameChatEvent.GAME_CHAT, callback: __name((l) => this.gameEventHandler(l), "callback") }],
      ),
      new ComponentDependency(new IIDHabboFriendBar(), (l) => {
        this._friendBar = l;
      }),
      new ComponentDependency(
        new IIDHabboFriendBarView(),
        (l) => {
          this._friendBarView = l;
        },
        false,
        [{ type: FriendBarResizeEvent.FRIENDBAR_RESIZE_EVENT, callback: f }],
      ),
      new ComponentDependency(new IIDHabboLandingView(), (l) => {
        this._landingView = l;
      }),
      new ComponentDependency(new IIDHabboQuestEngine(), (l) => {
        this._questEngine = l;
      }),
      new ComponentDependency(new IIDHabboMessenger(), (l) => {
        this._messenger = l;
      }),
      new ComponentDependency(new IIDHabboFreeFlowChat(), (l) => {
        this._freeFlowChat = l;
      }),
    ]);
  }
  initComponent() {
    super.initComponent();
    let e = __name((r) => this.onPerkAllowances(r), "onPerkAllowancesCallback");
    let t = null;
    if (t != null && this._windowManager != null) {
      this._avatarEffectSelector = new AvatarEffectSelector(this._windowManager);
      this._avatarEffectSelector.avatarRenderManager_ = this._avatarRenderManager;
      this._avatarEffectSelector.roomEngine = this._roomEngine;
      t.insert(this._avatarEffectSelector);
    }
    if (this._communication != null) {
      this._perkAllowancesMessageEvent = this._communication.addHabboConnectionMessageEvent(
        new PerkAllowancesMessageEvent(e),
      );
    }
  }
  toolbarAreaResized() {
    this.friendBarEventHandler(new FriendBarResizeEvent());
  }
  get windowManager() {
    return this._windowManager;
  }
  get localization() {
    return this._localization;
  }
  get catalog() {
    return this._catalog;
  }
  get habbiconController() {
    return this._habbiconController;
  }
  get inventory() {
    return this._inventory;
  }
  get roomEngine() {
    return this._roomEngine;
  }
  get soundManager() {
    return this._soundManager;
  }
  get freeFlowChat() {
    return this._freeFlowChat;
  }
  get activeRoomSession() {
    let e = this._desktop?.roomSession;
    return this._isInRoom && e && !e.isSpectatorMode ? e : null;
  }
  get currentChatStyle() {
    let e = this.activeRoomSession;
    return (this._desktop != null && e == null) || this._freeFlowChat?.chatStyleLibrary == null
      ? null
      : e?.isGameSession || !this.getBoolean("custom.chat.styles.enabled")
        ? SystemChatStyleEnum.NORMAL
        : ((e == null ? null : ChatStyleSelector.changedStyleId) ?? this._freeFlowChat.preferedChatStyle);
  }
  createNamePreviewBitmap(e, t, r) {
    let a = this.activeRoomSession;
    return this._desktop != null && a == null
      ? null
      : (this._freeFlowChat?.createNamePreviewBitmap(e, t, r, a?.roomId) ?? null);
  }
  createChatMessagePreviewBitmap(e, t, r, a, s) {
    return this._freeFlowChat == null
      ? null
      : this._freeFlowChat.createChatMessagePreviewBitmap(e, t, r | 0, a | 0, s | 0);
  }
  get friendBarView() {
    return this._friendBarView;
  }
  get toolbar() {
    return this._toolbar;
  }
  get habboHelp() {
    return this._habboHelp;
  }
  get habboGroupsManager() {
    return this._habboGroupsManager;
  }
  get userDefinedRoomEvents() {
    return this._userDefinedRoomEvents;
  }
  get habboTracking() {
    return this._habboTracking;
  }
  mouseEventPositionHasContextMenu(e) {
    return this._desktop?.mouseEventPositionHasInputEventWindow(e, 0) ?? false;
  }
  createDesktop(e) {
    if (this.disposed || e == null || this._roomEngine == null) return null;
    if (this._desktop != null) return this._desktop;
    this._desktop = new RoomDesktop(e, this.assets, this._communication?.connection ?? null);
    this._desktop.roomEngine = this._roomEngine;
    this._desktop.windowManager = this._windowManager;
    this._desktop.roomWidgetFactory = this._roomWidgetFactory;
    this._desktop.sessionDataManager = this._sessionDataManager;
    this._desktop.roomSessionManager = this._roomSessionManager;
    this._desktop.communicationManager = this._communication;
    this._desktop.friendList = this._friendList;
    this._desktop.avatarRenderManager_ = this._avatarRenderManager;
    this._desktop.inventory = this._inventory;
    this._desktop.messenger = this._messenger;
    this._desktop.toolbar = this._toolbar;
    this._desktop.navigator = this._habboNewNavigator?.legacyNavigator ?? this._navigator;
    this._desktop.habboGroupsManager = this._habboGroupsManager;
    this._desktop.avatarEditor = this._avatarEditor;
    this._desktop.catalog = this._catalog;
    this._desktop.adManager = this._adManager;
    this._desktop.localization = this._localization;
    this._desktop.habboHelp = this._habboHelp;
    this._desktop.moderation = this._moderation;
    this._desktop.config = this;
    this._desktop.soundManager = this._soundManager;
    this._desktop.habboTracking = this._habboTracking;
    this._desktop.userDefinedRoomEvents = this._userDefinedRoomEvents;
    this._desktop.wiredMenu = this._wiredMenu;
    this._desktop.gameManager = this._gameManager;
    this._desktop.questEngine = this._questEngine;
    this._desktop.freeFlowChat = this._freeFlowChat;
    let t = this.assets.getAssetByName("room_desktop_layout_xml");
    if (t != null) {
      this._desktop.layout = t.content;
    }
    this.createDesktopWidget(RoomWidgetEnum.LOADINGBAR);
    this.createDesktopWidget(RoomWidgetEnum.ROOM_QUEUE);
    this._desktop.init();
    this._desktop.requestInterstitial();
    this._interstitialShowing = false;
    this._desktopRoomId = e.roomId;
    return this._desktop;
  }
  disposeDesktop() {
    if (this._desktop != null) {
      let e = this._desktop.getWidgetState(RoomWidgetEnum.USER_CHOOSER);
      if (e !== RoomDesktop.WIDGET_STATE_UNDEFINED) {
        this._userChooserState = e;
      }
    }
    this._desktop?.dispose();
    this._desktop = null;
    this._isInRoom = false;
    this._interstitialShowing = false;
  }
  getActiveCanvasId(e) {
    return 1;
  }
  update(e) {
    this._desktop?.update(e);
  }
  set visible(e) {
    if (this._desktop != null) {
      this._desktop.visible = e;
    }
  }
  onRoomUseHabbicon(e) {
    if (!(
      !this.getBoolean("habbicons.enabled") ||
      e == null ||
      e.roomIndex < 0 ||
      e.habbiconId <= 0 ||
      this._desktop?.roomSession == null ||
      this._roomEngine == null
    )) {
      this._roomEngine.updateObjectUserAction(
        this._desktop.roomSession.roomId,
        e.roomIndex,
        RoomObjectVariableEnum.AVATAR_HABBICON,
        e.habbiconId,
      );
    }
  }
  hideWidget(e) {
    this._desktop?.processEvent(new HideRoomWidgetEvent(e));
  }
  showGamePlayerName(e, t, r, a) {
    this._desktop?.showGamePlayerName(e, t, r, a);
  }
  dispose() {
    if (!this.disposed) {
      this._avatarEffectSelector?.dispose();
      this._avatarEffectSelector = null;
      if (this._communication != null && this._perkAllowancesMessageEvent != null) {
        this._communication.removeHabboConnectionMessageEvent(this._perkAllowancesMessageEvent);
        this._perkAllowancesMessageEvent = null;
      }
      if (this._habbiconController != null) {
        this._habbiconController.removeEventListener(
          HabbiconControllerEvent.ROOM_USE_HABBICON,
          this._roomUseIconListener,
        );
        this._habbiconController = null;
      }
      this._roomWidgetFactory.dispose();
      this.disposeDesktop();
      for (let e of Object.values(this._reusableDesktopWidgets)) e?.dispose();
      this._reusableDesktopWidgets = {};
      this.removeUpdateReceiver(this);
      super.dispose();
    }
  }
  roomSessionStateEventHandler = __name((e) => {
    switch (e.type) {
      case RoomSessionEvent.CREATED:
        this.createDesktop(e.session);
        if (e.session.isGameSession) {
          this._toolbar?.setToolbarState(HabboToolbarEnum.TOOLBAR_STATE_HIDDEN);
          if (this._friendBar != null) {
            this._friendBar.visible = false;
          }
        }
        this._landingView?.disable();
        break;
      case RoomSessionEvent.STARTED:
      case RoomSessionEvent.SESSION_ROOM_DATA:
        this.defineToolbarState(e.session);
        this._landingView?.disable();
        break;
      case RoomSessionEvent.ENDED:
        this.disposeDesktop();
        if (e.session.isGameSession) {
          if (this._friendBar != null) {
            this._friendBar.visible = true;
          }
          this._gameManager?.onSnowWarArenaSessionEnded();
        } else {
          if (e.openLandingPage) {
            this._landingView?.activate();
          }
        }
        break;
    }
  }, "roomSessionStateEventHandler");
  roomSessionEventHandler = __name((e) => {
    this._desktop?.processEvent(e);
  }, "roomSessionEventHandler");
  sessionDataEventHandler(e) {
    this._desktop?.processEvent(e);
  }
  roomSessionDialogEventHandler = __name((e) => {
    let t = null;
    let r = "${error.title}";
    switch (e.type) {
      case RoomSessionErrorMessageEvent.MAX_NUMBER_OF_PETS:
        t = "${room.error.max_pets}";
        break;
      case RoomSessionErrorMessageEvent.MAX_NUMBER_OF_OWN_PETS:
        t = "${room.error.max_own_pets}";
        break;
      case RoomSessionErrorMessageEvent.KICKED_BY_OWNER:
        t = "${room.error.kicked}";
        r = "${generic.alert.title}";
        break;
      case RoomSessionErrorMessageEvent.PETS_FORBIDDEN_IN_HOTEL:
        t = "${room.error.pets.forbidden_in_hotel}";
        break;
      case RoomSessionErrorMessageEvent.PETS_FORBIDDEN_IN_FLAT:
        t = "${room.error.pets.forbidden_in_flat}";
        break;
      case RoomSessionErrorMessageEvent.NO_FREE_TILES_FOR_PET:
        t = "${room.error.pets.no_free_tiles}";
        break;
      case RoomSessionErrorMessageEvent.SELECTED_TILE_NOT_FREE_FOR_PET:
        t = "${room.error.pets.selected_tile_not_free}";
        break;
      case RoomSessionErrorMessageEvent.BOTS_FORBIDDEN_IN_HOTEL:
        t = "${room.error.bots.forbidden_in_hotel}";
        break;
      case RoomSessionErrorMessageEvent.BOTS_FORBIDDEN_IN_FLAT:
        t = "${room.error.bots.forbidden_in_flat}";
        break;
      case RoomSessionErrorMessageEvent.BOT_LIMIT_REACHED:
        t = "${room.error.max_bots}";
        break;
      case RoomSessionErrorMessageEvent.SELECTED_TILE_NOT_FREE_FOR_BOT:
        t = "${room.error.bots.selected_tile_not_free}";
        break;
      case RoomSessionErrorMessageEvent.BOT_NAME_NOT_ACCEPTED:
        t = "${room.error.bots.name.not.accepted}";
        break;
    }
    if (t != null) {
      this._windowManager?.alert(r, t, 0, (...a) => {
        let [s] = a;
        s?.dispose?.();
      });
    }
  }, "roomSessionDialogEventHandler");
  interstitialShowEventHandler(e) {
    this._desktop?.processEvent(e);
    this._interstitialShowing = true;
  }
  interstitialNotAvailableEventHandler(e) {
    this._interstitialShowing = false;
  }
  interstitialCompleteEventHandler(e) {
    this._interstitialShowing = false;
    if (e.status === "complete") {
      this._communication?.connection?.send(new InterstitialShownMessageComposer());
    }
    this._desktop?.processEvent(e);
    this._roomSessionManager
      ?.getSession(this._roomEngine?.activeRoomId ?? 0)
      ?.sendChangePostureMessage(RoomWidgetChangePostureMessage.POSTURE_STAND);
  }
  adEventHandler(e) {
    this._desktop?.processEvent(e);
  }
  friendBarEventHandler = __name((e) => {
    this._desktop?.processEvent(e);
  }, "friendBarEventHandler");
  roomEngineEventHandler = __name((e) => {
    this._desktop?.roomEngineEventHandler(e);
    let t = e;
    if (t.roomId === this._desktopRoomId && t.type === RoomEngineEvent.ROOM_OBJECTS_INITIALIZED) {
      if (this._interstitialShowing) {
        (this._roomSessionManager?.getSession(this._desktopRoomId) ?? null)?.sendAvatarExpressionMessage(
          AvatarExpressionEnum.IDLE.ordinal,
        );
      }
      this._interstitialShowing = false;
    }
    if (t.roomId === this._desktopRoomId && t.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._interstitialShowing = false;
    }
  }, "roomEngineEventHandler");
  furnitureLabelEventHandler(e) {
    if (this._roomEngine != null) {
      this._desktop?.furnitureLabelEventHandler(e);
    }
  }
  roomObjectEventHandler = __name((e) => {
    this._desktop?.roomObjectEventHandler(e);
  }, "roomObjectEventHandler");
  roomEventHandler = __name((e) => {
    let t = e;
    if (!RoomId.isRoomPreviewerId(t.roomId)) {
      if (this._desktop == null && this._roomSessionManager != null) {
        let r = this._roomSessionManager.getSession(t.roomId);
        if (r != null) {
          this.createDesktop(r);
        }
      }
      if (t.type === RoomEngineEvent.ROOM_INITIALIZED && this._desktop != null) {
        let r = this.getActiveCanvasId(t.roomId);
        this._desktop.createRoomView(r);
        if (this._roomEngine != null && !RoomId.isRoomPreviewerId(t.roomId)) {
          this._roomEngine.setActiveRoom(t.roomId);
          this._desktop.initCameraLocation(r);
        }
        if (this._freeFlowChat != null) {
          this._freeFlowChatAttached = true;
          if (this._freeFlowChat.displayObject != null) {
            this._desktop.layoutManager?.getChatContainer()?.setDisplayObject(this._freeFlowChat.displayObject);
          }
        }
        for (let a of [RoomWidgetEnum.INFOSTAND_WIDGET, RoomWidgetEnum.LOCATION_WIDGET, RoomWidgetEnum.ROOM_TOOLS])
          this.createDesktopWidget(a);
        if (!this._desktop.roomSession?.isSpectatorMode) {
          for (let a of [
            RoomWidgetEnum.ME_MENU_WIDGET,
            RoomWidgetEnum.CHAT_INPUT_WIDGET,
            RoomWidgetEnum.FRIEND_REQUEST,
          ])
            this.createDesktopWidget(a);
          if (this.getBoolean("avatar.widget.enabled")) {
            this.createDesktopWidget(RoomWidgetEnum.AVATAR_INFO);
          }
        }
        for (let a of [
          RoomWidgetEnum.FURNI_PLACEHOLDER_WIDGET,
          RoomWidgetEnum.FURNI_CREDIT_WIDGET,
          RoomWidgetEnum.FURNI_STICKIE_WIDGET,
          RoomWidgetEnum.FURNI_PRESENT_WIDGET,
          RoomWidgetEnum.FURNI_TROPHY_WIDGET,
          RoomWidgetEnum.FURNI_ECOTRONBOX_WIDGET,
          RoomWidgetEnum.FURNITURE_LABEL,
          RoomWidgetEnum.FURNI_PET_PACKAGE_WIDGET,
          RoomWidgetEnum.DOORBELL,
          RoomWidgetEnum.POLL,
          RoomWidgetEnum.DIMMER,
          RoomWidgetEnum.CLOTHING_CHANGE,
          RoomWidgetEnum.CONVERSION_TRACKING,
          RoomWidgetEnum.MANNEQUIN,
          RoomWidgetEnum.ROOM_BACKGROUND_COLOR,
          RoomWidgetEnum.AREA_HIDE,
          RoomWidgetEnum.CUSTOM_USER_NOTIFICATION,
          RoomWidgetEnum.FURNI_CHOOSER,
          RoomWidgetEnum.PLAYLIST_EDITOR_WIDGET,
          RoomWidgetEnum.SPAMWALL_POSTIT_WIDGET,
          RoomWidgetEnum.FURNITURE_CONTEXT_MENU,
          RoomWidgetEnum.CAMERA,
          RoomWidgetEnum.FURNI_ACHIEVEMENT_RESOLUTION_ENGRAVING,
          RoomWidgetEnum.FRIEND_FURNI_CONFIRM,
          RoomWidgetEnum.FRIEND_FURNI_ENGRAVING,
          RoomWidgetEnum.HIGH_SCORE_DISPLAY,
          RoomWidgetEnum.INTERNAL_LINK,
          RoomWidgetEnum.CUSTOM_STACK_HEIGHT,
          RoomWidgetEnum.YOUTUBE,
          RoomWidgetEnum.RENTABLESPACE,
          RoomWidgetEnum.VIMEO,
          RoomWidgetEnum.EXTERNAL_IMAGE,
          RoomWidgetEnum.UI_HELP_BUBBLE,
          RoomWidgetEnum.WORD_QUIZZ,
          RoomWidgetEnum.ROOM_THUMBNAIL_CAMERA,
          RoomWidgetEnum.ROOM_LINK,
          RoomWidgetEnum.CRAFTING,
        ])
          this.createDesktopWidget(a);
        if (!this.getBoolean("memenu.effects.widget.disabled")) {
          this.createDesktopWidget(RoomWidgetEnum.EFFECTS);
        }
        this.createDesktopWidget(RoomWidgetEnum.USER_CHOOSER, this._userChooserState);
        this._isInRoom = true;
        return;
      }
      if (t.type === RoomEngineEvent.ROOM_ENTRANCE_AFTER_SPECTATE && this._desktop != null) {
        this._desktop.enterAfterSpectate();
        this._desktop.disposeWidget(RoomWidgetEnum.ROOM_QUEUE);
        this._desktop.createWidget(RoomWidgetEnum.ME_MENU_WIDGET);
        this._desktop.createWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET);
        this._desktop.createWidget(RoomWidgetEnum.FRIEND_REQUEST);
        if (this.getBoolean("avatar.widget.enabled")) {
          this._desktop.createWidget(RoomWidgetEnum.AVATAR_INFO);
        }
        return;
      }
      if (t.type === RoomEngineRoomColorEvent.ROOM_COLOR && this._desktop != null) {
        let r = t;
        if (r.bgOnly) {
          this._desktop.setRoomViewColor(16777215, 255);
        } else {
          this._desktop.setRoomViewColor(r.color, r.brightness, r.dimmerLighting);
        }
        return;
      }
      if (t.type === RoomEngineZoomEvent.ROOM_ZOOM) {
        let r = t;
        if (
          (r.isFlipForced && this._roomEngine?._rcd3705bdcee63e) ||
          (this._desktop != null && !this._desktop._rc366822b81495c())
        )
          return;
        let a = this._roomEngine?.activeRoomId ?? 0;
        let s = this.getActiveCanvasId(a);
        let o = r.level < 1 ? 0.5 : 1 << (Math.min(5, Math.floor(r.level)) - 1);
        if (this._desktop != null && !r.isFlipForced) {
          this._desktop.animateRoomCanvasScale(o);
        } else {
          this._roomEngine?.setRoomCanvasScale(a, s, o, null, null, r.isFlipForced);
        }
        return;
      }
      if (t.type === RoomEngineDimmerStateEvent.DIMMER_STATE) {
        this._desktop?.processEvent(e);
        return;
      }
      if (t.type === RoomEngineHSLColorEnableEvent.ROOM_BACKGROUND_COLOR && this._desktop != null) {
        let r = t;
        if (r.enable) {
          this._desktop.setRoomBackgroundColor(r.hue, r.saturation, r.lightness);
        } else {
          this._desktop.setRoomBackgroundColor(0, 0, 0);
        }
        return;
      }
      if (t.type === RoomEngineEvent.ROOM_DISPOSED) {
        this.disposeDesktop();
      }
    }
  }, "roomEventHandler");
  gameEventHandler(e) {
    this._desktop?.processEvent(e);
  }
  createDesktopWidget(e, t = 0) {
    if (this._desktop == null) return;
    let r = RoomUI._reuseRoomDesktopWidgetTypes.indexOf(e) !== -1;
    let a = r ? (this._reusableDesktopWidgets[e] ?? null) : null;
    let s = this._desktop.createWidget(e, r, a);
    if (r && a == null && s != null) {
      this._reusableDesktopWidgets[e] = s;
    }
    s?.initialize(t);
  }
  defineToolbarState(e) {
    if (this._toolbar != null) {
      if (this.getBoolean("nux.lobbies.enabled") && (this._sessionDataManager?.isRealNoob ?? false)) {
        if (e?.isNoobRoom) {
          this._toolbar.setToolbarState(HabboToolbarEnum.TOOLBAR_STATE_NOOB_NOT_HOME);
        } else {
          this._toolbar.setToolbarState(HabboToolbarEnum.TOOLBAR_STATE_NOOB_HOME);
        }
        return;
      }
      this._toolbar.setToolbarState(HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW);
    }
  }
  onPerkAllowances = __name((e) => {
    if (this._freeFlowChat != null && this._isInRoom && !this._freeFlowChatAttached) {
      setTimeout(() => this.delayedAddToStageFreeFlowChat(), 250);
    }
    if (this._isInRoom && this._desktop != null) {
      this._desktop.processEvent(new RoomDesktopMouseZoomEnableEvent(e.getParser().isPerkAllowed(PerkEnum.MOUSE_ZOOM)));
    }
  }, "onPerkAllowances");
  delayedAddToStageFreeFlowChat() {
    if (this._desktop != null && this._freeFlowChat?.displayObject != null) {
      this._desktop.layoutManager?.getChatContainer()?.setDisplayObject(this._freeFlowChat.displayObject);
      this._freeFlowChatAttached = true;
    }
  }
};
