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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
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
    let roomEngineEventHandlerCallback = __name(
      (event) => this.roomEngineEventHandler(event),
      "roomEngineEventHandlerCallback",
    );
    let roomEventHandlerCallback = __name((event) => this.roomEventHandler(event), "roomEventHandlerCallback");
    let furnitureLabelEventHandlerCallback = __name(
      (event) => this.furnitureLabelEventHandler(event),
      "furnitureLabelEventHandlerCallback",
    );
    let roomObjectEventHandlerCallback = __name(
      (event) => this.roomObjectEventHandler(event),
      "roomObjectEventHandlerCallback",
    );
    let roomSessionStateEventHandlerCallback = __name(
      (event) => this.roomSessionStateEventHandler(event),
      "roomSessionStateEventHandlerCallback",
    );
    let roomSessionEventHandlerCallback = __name(
      (event) => this.roomSessionEventHandler(event),
      "roomSessionEventHandlerCallback",
    );
    let roomSessionDialogEventHandlerCallback = __name(
      (event) => this.roomSessionDialogEventHandler(event),
      "roomSessionDialogEventHandlerCallback",
    );
    let sessionDataEventHandlerCallback = __name(
      (event) => this.sessionDataEventHandler(event),
      "friendBarEventHandlerCallback_",
    );
    let friendBarEventHandlerCallback = __name(
      (event) => this.friendBarEventHandler(event),
      "friendBarEventHandlerCallback",
    );
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        true,
        [
          { type: RoomEngineEvent.ROOM_ENGINE_INITIALIZED, callback: roomEngineEventHandlerCallback },
          { type: RoomEngineEvent.ROOM_INITIALIZED, callback: roomEventHandlerCallback },
          { type: RoomEngineEvent.ROOM_OBJECTS_INITIALIZED, callback: roomEngineEventHandlerCallback },
          { type: RoomEngineEvent.ROOM_DISPOSED, callback: roomEventHandlerCallback },
          { type: RoomEngineEvent.ROOM_ENGINE_NORMAL_MODE, callback: roomEngineEventHandlerCallback },
          { type: RoomEngineEvent.ROOM_ENGINE_GAME_MODE, callback: roomEngineEventHandlerCallback },
          { type: RoomEngineEvent.ROOM_ENTRANCE_AFTER_SPECTATE, callback: roomEventHandlerCallback },
          { type: RoomEngineRoomColorEvent.ROOM_COLOR, callback: roomEventHandlerCallback },
          { type: RoomEngineZoomEvent.ROOM_ZOOM, callback: roomEventHandlerCallback },
          { type: RoomEngineHSLColorEnableEvent.ROOM_BACKGROUND_COLOR, callback: roomEventHandlerCallback },
          { type: RoomEngineDimmerStateEvent.DIMMER_STATE, callback: roomEventHandlerCallback },
          { type: RoomEngineObjectEvent.SELECTED, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineObjectEvent.DESELECTED, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineObjectEvent.ADDED, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineFurnitureLabelEvent.FURNITURE_LABEL_UPDATED, callback: furnitureLabelEventHandlerCallback },
          { type: RoomEngineObjectEvent.REMOVED, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineObjectEvent.PLACED, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineObjectEvent.REQUEST_MOVE, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineObjectEvent.REQUEST_ROTATE, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineObjectEvent.REQUEST_PICKUP, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineObjectEvent.MOUSE_ENTER, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineObjectEvent.MOUSE_LEAVE, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_OPEN_FURNI_CONTEXT_MENU, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_CLOSE_FURNI_CONTEXT_MENU, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_CREDITFURNI, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_STICKIE, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_PRESENT, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_TROPHY, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_TEASER, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_ECOTRONBOX, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_PLACEHOLDER, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_DIMMER, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REMOVE_DIMMER, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_CLOTHING_CHANGE, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_PLAYLIST_EDITOR, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_MANNEQUIN, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_BACKGROUND_COLOR, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_AREA_HIDE, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineAreaHideStateWidgetEvent.UPDATE_STATE_AREA_HIDE, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineUseProductEvent.USE_PRODUCT_FROM_INVENTORY, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineUseProductEvent.USE_PRODUCT_FROM_ROOM, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineSoundMachineEvent.JUKEBOX_DISPOSE, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineRoomAdEvent.FURNI_CLICK, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineRoomAdEvent.FURNI_DOUBLE_CLICK, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineRoomAdEvent.TOOLTIP_SHOW, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineRoomAdEvent.TOOLTIP_HIDE, callback: roomObjectEventHandlerCallback },
          {
            type: RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_ENGRAVING,
            callback: roomObjectEventHandlerCallback,
          },
          { type: RoomEngineToWidgetEvent.REQUEST_BADGE_DISPLAY_ENGRAVING, callback: roomObjectEventHandlerCallback },
          {
            type: RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_FAILED,
            callback: roomObjectEventHandlerCallback,
          },
          {
            type: RoomEngineToWidgetEvent.REQUEST_FRIEND_FURNITURE_ENGRAVING,
            callback: roomObjectEventHandlerCallback,
          },
          { type: RoomEngineToWidgetEvent.REQUEST_HIGH_SCORE_DISPLAY, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_HIDE_HIGH_SCORE_DISPLAY, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_INTERNAL_LINK, callback: roomObjectEventHandlerCallback },
          { type: RoomEngineToWidgetEvent.REQUEST_ROOM_LINK, callback: roomObjectEventHandlerCallback },
        ],
      ),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (roomSessionManager) => {
          this._roomSessionManager = roomSessionManager;
        },
        true,
        [
          { type: RoomSessionEvent.CREATED, callback: roomSessionStateEventHandlerCallback },
          { type: RoomSessionEvent.STARTED, callback: roomSessionStateEventHandlerCallback },
          { type: RoomSessionEvent.ENDED, callback: roomSessionStateEventHandlerCallback },
          { type: RoomSessionEvent.SESSION_ROOM_DATA, callback: roomSessionStateEventHandlerCallback },
          { type: RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionChatEvent.ROOM_SESSION_FLOODCONTROL_EVENT, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionUserBadgesEvent.USER_BADGES, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionDoorbellEvent.DOORBELL, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionDoorbellEvent.REJECTED, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionDoorbellEvent.ACCEPTED, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED, callback: roomSessionEventHandlerCallback },
          {
            type: RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_REQUESTED,
            callback: roomSessionEventHandlerCallback,
          },
          {
            type: RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_RESULT,
            callback: roomSessionEventHandlerCallback,
          },
          { type: RoomSessionQueueEvent.QUEUE_STATUS, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionPollEvent.CONTENT, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionPollEvent.ERROR, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionPollEvent.OFFER, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionWordQuizEvent.QUESTION_ANSWERED, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionWordQuizEvent.FINISHED, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionWordQuizEvent.NEW_QUESTION, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionDimmerPresetsEvent.ROOM_DIMMER_PRESETS, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionFriendRequestEvent.FRIEND_REQUEST, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionUserDataUpdateEvent.USER_DATA_UPDATED, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionDanceEvent.DANCE, callback: roomSessionEventHandlerCallback },
          { type: RoomSessionErrorMessageEvent.MAX_NUMBER_OF_PETS, callback: roomSessionDialogEventHandlerCallback },
          {
            type: RoomSessionErrorMessageEvent.MAX_NUMBER_OF_OWN_PETS,
            callback: roomSessionDialogEventHandlerCallback,
          },
          { type: RoomSessionErrorMessageEvent.KICKED_BY_OWNER, callback: roomSessionDialogEventHandlerCallback },
          {
            type: RoomSessionErrorMessageEvent.PETS_FORBIDDEN_IN_HOTEL,
            callback: roomSessionDialogEventHandlerCallback,
          },
          {
            type: RoomSessionErrorMessageEvent.PETS_FORBIDDEN_IN_FLAT,
            callback: roomSessionDialogEventHandlerCallback,
          },
          { type: RoomSessionErrorMessageEvent.NO_FREE_TILES_FOR_PET, callback: roomSessionDialogEventHandlerCallback },
          {
            type: RoomSessionErrorMessageEvent.SELECTED_TILE_NOT_FREE_FOR_PET,
            callback: roomSessionDialogEventHandlerCallback,
          },
          {
            type: RoomSessionErrorMessageEvent.BOTS_FORBIDDEN_IN_HOTEL,
            callback: roomSessionDialogEventHandlerCallback,
          },
          {
            type: RoomSessionErrorMessageEvent.BOTS_FORBIDDEN_IN_FLAT,
            callback: roomSessionDialogEventHandlerCallback,
          },
          { type: RoomSessionErrorMessageEvent.BOT_LIMIT_REACHED, callback: roomSessionDialogEventHandlerCallback },
          {
            type: RoomSessionErrorMessageEvent.SELECTED_TILE_NOT_FREE_FOR_BOT,
            callback: roomSessionDialogEventHandlerCallback,
          },
          { type: RoomSessionErrorMessageEvent.BOT_NAME_NOT_ACCEPTED, callback: roomSessionDialogEventHandlerCallback },
        ],
      ),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (sessionDataManager) => {
          this._sessionDataManager = sessionDataManager;
        },
        false,
        [
          { type: PerksUpdatedEvent.PERKS_UPDATED, callback: sessionDataEventHandlerCallback },
          { type: SessionDataPreferencesEvent.UPDATED, callback: sessionDataEventHandlerCallback },
          { type: SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED, callback: sessionDataEventHandlerCallback },
          { type: UserNameUpdateEvent.NAME_UPDATE, callback: sessionDataEventHandlerCallback },
        ],
      ),
      new ComponentDependency(new IIDHabboFriendList(), (friendList) => {
        this._friendList = friendList;
      }),
      new ComponentDependency(new IIDAvatarRenderManager(), (avatarRenderManager) => {
        this._avatarRenderManager = avatarRenderManager;
      }),
      new ComponentDependency(new IIDHabboInventory(), (inventory) => {
        this._inventory = inventory;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (toolbar) => {
        this._toolbar = toolbar;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (navigator) => {
        this._navigator = navigator;
      }),
      new ComponentDependency(new IIDHabboNewNavigator(), (habboNewNavigator) => {
        this._habboNewNavigator = habboNewNavigator;
      }),
      new ComponentDependency(new IIDHabboGroupsManager(), (habboGroupsManager) => {
        this._habboGroupsManager = habboGroupsManager;
      }),
      new ComponentDependency(new IIDHabboAvatarEditor(), (avatarEditor) => {
        this._avatarEditor = avatarEditor;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (catalog) => {
        this._catalog = catalog;
      }),
      new ComponentDependency(new IIDHabbiconController(), (habbiconController) => {
        this._roomUseIconListener ??= (event) => this.onRoomUseHabbicon(event);
        this._habbiconController?.removeEventListener(
          HabbiconControllerEvent.ROOM_USE_HABBICON,
          this._roomUseIconListener,
        );
        this._habbiconController = habbiconController;
        if (this._habbiconController != null && this.getBoolean("habbicons.enabled")) {
          this._habbiconController.addEventListener(
            HabbiconControllerEvent.ROOM_USE_HABBICON,
            this._roomUseIconListener,
          );
        }
      }),
      new ComponentDependency(
        new IIDHabboAdManager(),
        (adManager) => {
          this._adManager = adManager;
        },
        false,
        [
          {
            type: InterstitialEvent.INTERSTITIAL_NOT_SHOWN,
            callback: __name((event) => this.interstitialNotAvailableEventHandler(event), "callback"),
          },
          {
            type: InterstitialEvent.INTERSTITIAL_COMPLETE,
            callback: __name((event) => this.interstitialCompleteEventHandler(event), "callback"),
          },
          {
            type: InterstitialEvent.INTERSTITIAL_SHOW,
            callback: __name((event) => this.interstitialShowEventHandler(event), "callback"),
          },
          { type: AdEvent.ROOM_AD_SHOW, callback: __name((event) => this.adEventHandler(event), "callback") },
        ],
      ),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(new IIDHabboHelp(), (habboHelp) => {
        this._habboHelp = habboHelp;
      }),
      new ComponentDependency(new IIDHabboModeration(), (moderation) => {
        this._moderation = moderation;
      }),
      new ComponentDependency(new IIDHabboSoundManager(), (soundManager) => {
        this._soundManager = soundManager;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(new IIDWiredMenuController(), (wiredMenu) => {
        this._wiredMenu = wiredMenu;
        if (this._desktop != null) {
          this._desktop.wiredMenu = this._wiredMenu;
        }
      }),
      new ComponentDependency(new IIDHabboUserDefinedRoomEvents(), (userDefinedRoomEvents) => {
        this._userDefinedRoomEvents = userDefinedRoomEvents;
      }),
      new ComponentDependency(new IIDHabboTracking(), (habboTracking) => {
        this._habboTracking = habboTracking;
      }),
      new ComponentDependency(
        new IIDHabboGameManager(),
        (gameManager) => {
          this._gameManager = gameManager;
        },
        false,
        [{ type: GameChatEvent.GAME_CHAT, callback: __name((event) => this.gameEventHandler(event), "callback") }],
      ),
      new ComponentDependency(new IIDHabboFriendBar(), (friendBar) => {
        this._friendBar = friendBar;
      }),
      new ComponentDependency(
        new IIDHabboFriendBarView(),
        (friendBarView) => {
          this._friendBarView = friendBarView;
        },
        false,
        [{ type: FriendBarResizeEvent.FRIENDBAR_RESIZE_EVENT, callback: friendBarEventHandlerCallback }],
      ),
      new ComponentDependency(new IIDHabboLandingView(), (landingView) => {
        this._landingView = landingView;
      }),
      new ComponentDependency(new IIDHabboQuestEngine(), (questEngine) => {
        this._questEngine = questEngine;
      }),
      new ComponentDependency(new IIDHabboMessenger(), (messenger) => {
        this._messenger = messenger;
      }),
      new ComponentDependency(new IIDHabboFreeFlowChat(), (freeFlowChat) => {
        this._freeFlowChat = freeFlowChat;
      }),
    ]);
  }
  initComponent() {
    super.initComponent();
    let onPerkAllowancesCallback = __name((event) => this.onPerkAllowances(event), "onPerkAllowancesCallback");
    let effectSelectorWindow = null;
    if (effectSelectorWindow != null && this._windowManager != null) {
      this._avatarEffectSelector = new AvatarEffectSelector(this._windowManager);
      this._avatarEffectSelector.avatarRenderManager_ = this._avatarRenderManager;
      this._avatarEffectSelector.roomEngine = this._roomEngine;
      effectSelectorWindow.insert(this._avatarEffectSelector);
    }
    if (this._communication != null) {
      this._perkAllowancesMessageEvent = this._communication.addHabboConnectionMessageEvent(
        new PerkAllowancesMessageEvent(onPerkAllowancesCallback),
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
    let roomSession = this._desktop?.roomSession;
    return this._isInRoom && roomSession && !roomSession.isSpectatorMode ? roomSession : null;
  }
  get currentChatStyle() {
    let activeRoomSession = this.activeRoomSession;
    return (this._desktop != null && activeRoomSession == null) || this._freeFlowChat?.chatStyleLibrary == null
      ? null
      : activeRoomSession?.isGameSession || !this.getBoolean("custom.chat.styles.enabled")
        ? SystemChatStyleEnum.NORMAL
        : ((activeRoomSession == null ? null : ChatStyleSelector.changedStyleId) ??
          this._freeFlowChat.preferedChatStyle);
  }
  createNamePreviewBitmap(userName, styleId, width) {
    let activeRoomSession = this.activeRoomSession;
    return this._desktop != null && activeRoomSession == null
      ? null
      : (this._freeFlowChat?.createNamePreviewBitmap(userName, styleId, width, activeRoomSession?.roomId) ?? null);
  }
  createChatMessagePreviewBitmap(text, userName, styleId, chatType, chatBubbleWidthOverride) {
    return this._freeFlowChat == null
      ? null
      : this._freeFlowChat.createChatMessagePreviewBitmap(
          text,
          userName,
          styleId | 0,
          chatType | 0,
          chatBubbleWidthOverride | 0,
        );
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
  mouseEventPositionHasContextMenu(mouseEvent) {
    return this._desktop?.mouseEventPositionHasInputEventWindow(mouseEvent, 0) ?? false;
  }
  createDesktop(roomSession) {
    if (this.disposed || roomSession == null || this._roomEngine == null) return null;
    if (this._desktop != null) return this._desktop;
    this._desktop = new RoomDesktop(roomSession, this.assets, this._communication?.connection ?? null);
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
    let roomDesktopLayoutXml = this.assets.getAssetByName("room_desktop_layout_xml");
    if (roomDesktopLayoutXml != null) {
      this._desktop.layout = roomDesktopLayoutXml.content;
    }
    this.createDesktopWidget(RoomWidgetEnum.LOADINGBAR);
    this.createDesktopWidget(RoomWidgetEnum.ROOM_QUEUE);
    this._desktop.init();
    this._desktop.requestInterstitial();
    this._interstitialShowing = false;
    this._desktopRoomId = roomSession.roomId;
    return this._desktop;
  }
  disposeDesktop() {
    if (this._desktop != null) {
      let widgetState = this._desktop.getWidgetState(RoomWidgetEnum.USER_CHOOSER);
      if (widgetState !== RoomDesktop.WIDGET_STATE_UNDEFINED) {
        this._userChooserState = widgetState;
      }
    }
    this._desktop?.dispose();
    this._desktop = null;
    this._isInRoom = false;
    this._interstitialShowing = false;
  }
  getActiveCanvasId(roomId) {
    return 1;
  }
  update(deltaTime) {
    this._desktop?.update(deltaTime);
  }
  set visible(visible) {
    if (this._desktop != null) {
      this._desktop.visible = visible;
    }
  }
  onRoomUseHabbicon(habbiconControllerEvent) {
    if (!(
      !this.getBoolean("habbicons.enabled") ||
      habbiconControllerEvent == null ||
      habbiconControllerEvent.roomIndex < 0 ||
      habbiconControllerEvent.habbiconId <= 0 ||
      this._desktop?.roomSession == null ||
      this._roomEngine == null
    )) {
      this._roomEngine.updateObjectUserAction(
        this._desktop.roomSession.roomId,
        habbiconControllerEvent.roomIndex,
        RoomObjectVariableEnum.AVATAR_HABBICON,
        habbiconControllerEvent.habbiconId,
      );
    }
  }
  hideWidget(widgetType) {
    this._desktop?.processEvent(new HideRoomWidgetEvent(widgetType));
  }
  showGamePlayerName(gameObjectId, playerName, nameColor, durationMs) {
    this._desktop?.showGamePlayerName(gameObjectId, playerName, nameColor, durationMs);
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
      for (let desktopWidget of Object.values(this._reusableDesktopWidgets)) desktopWidget?.dispose();
      this._reusableDesktopWidgets = {};
      this.removeUpdateReceiver(this);
      super.dispose();
    }
  }
  roomSessionStateEventHandler = __name((event) => {
    switch (event.type) {
      case RoomSessionEvent.CREATED:
        this.createDesktop(event.session);
        if (event.session.isGameSession) {
          this._toolbar?.setToolbarState(HabboToolbarEnum.TOOLBAR_STATE_HIDDEN);
          if (this._friendBar != null) {
            this._friendBar.visible = false;
          }
        }
        this._landingView?.disable();
        break;
      case RoomSessionEvent.STARTED:
      case RoomSessionEvent.SESSION_ROOM_DATA:
        this.defineToolbarState(event.session);
        this._landingView?.disable();
        break;
      case RoomSessionEvent.ENDED:
        this.disposeDesktop();
        if (event.session.isGameSession) {
          if (this._friendBar != null) {
            this._friendBar.visible = true;
          }
          this._gameManager?.onSnowWarArenaSessionEnded();
        } else {
          if (event.openLandingPage) {
            this._landingView?.activate();
          }
        }
        break;
    }
  }, "roomSessionStateEventHandler");
  roomSessionEventHandler = __name((event) => {
    this._desktop?.processEvent(event);
  }, "roomSessionEventHandler");
  sessionDataEventHandler(sessionDataEvent) {
    this._desktop?.processEvent(sessionDataEvent);
  }
  roomSessionDialogEventHandler = __name((event) => {
    let message = null;
    let title = "${error.title}";
    switch (event.type) {
      case RoomSessionErrorMessageEvent.MAX_NUMBER_OF_PETS:
        message = "${room.error.max_pets}";
        break;
      case RoomSessionErrorMessageEvent.MAX_NUMBER_OF_OWN_PETS:
        message = "${room.error.max_own_pets}";
        break;
      case RoomSessionErrorMessageEvent.KICKED_BY_OWNER:
        message = "${room.error.kicked}";
        title = "${generic.alert.title}";
        break;
      case RoomSessionErrorMessageEvent.PETS_FORBIDDEN_IN_HOTEL:
        message = "${room.error.pets.forbidden_in_hotel}";
        break;
      case RoomSessionErrorMessageEvent.PETS_FORBIDDEN_IN_FLAT:
        message = "${room.error.pets.forbidden_in_flat}";
        break;
      case RoomSessionErrorMessageEvent.NO_FREE_TILES_FOR_PET:
        message = "${room.error.pets.no_free_tiles}";
        break;
      case RoomSessionErrorMessageEvent.SELECTED_TILE_NOT_FREE_FOR_PET:
        message = "${room.error.pets.selected_tile_not_free}";
        break;
      case RoomSessionErrorMessageEvent.BOTS_FORBIDDEN_IN_HOTEL:
        message = "${room.error.bots.forbidden_in_hotel}";
        break;
      case RoomSessionErrorMessageEvent.BOTS_FORBIDDEN_IN_FLAT:
        message = "${room.error.bots.forbidden_in_flat}";
        break;
      case RoomSessionErrorMessageEvent.BOT_LIMIT_REACHED:
        message = "${room.error.max_bots}";
        break;
      case RoomSessionErrorMessageEvent.SELECTED_TILE_NOT_FREE_FOR_BOT:
        message = "${room.error.bots.selected_tile_not_free}";
        break;
      case RoomSessionErrorMessageEvent.BOT_NAME_NOT_ACCEPTED:
        message = "${room.error.bots.name.not.accepted}";
        break;
    }
    if (message != null) {
      this._windowManager?.alert(title, message, 0, (...args) => {
        let [dialog] = args;
        dialog?.dispose?.();
      });
    }
  }, "roomSessionDialogEventHandler");
  interstitialShowEventHandler(interstitialEvent) {
    this._desktop?.processEvent(interstitialEvent);
    this._interstitialShowing = true;
  }
  interstitialNotAvailableEventHandler(interstitialEvent) {
    this._interstitialShowing = false;
  }
  interstitialCompleteEventHandler(interstitialEvent) {
    this._interstitialShowing = false;
    if (interstitialEvent.status === "complete") {
      this._communication?.connection?.send(new InterstitialShownMessageComposer());
    }
    this._desktop?.processEvent(interstitialEvent);
    this._roomSessionManager
      ?.getSession(this._roomEngine?.activeRoomId ?? 0)
      ?.sendChangePostureMessage(RoomWidgetChangePostureMessage.POSTURE_STAND);
  }
  adEventHandler(adEvent) {
    this._desktop?.processEvent(adEvent);
  }
  friendBarEventHandler = __name((event) => {
    this._desktop?.processEvent(event);
  }, "friendBarEventHandler");
  roomEngineEventHandler = __name((event) => {
    this._desktop?.roomEngineEventHandler(event);
    let roomEngineEvent = event;
    if (
      roomEngineEvent.roomId === this._desktopRoomId &&
      roomEngineEvent.type === RoomEngineEvent.ROOM_OBJECTS_INITIALIZED
    ) {
      if (this._interstitialShowing) {
        (this._roomSessionManager?.getSession(this._desktopRoomId) ?? null)?.sendAvatarExpressionMessage(
          AvatarExpressionEnum.IDLE.ordinal,
        );
      }
      this._interstitialShowing = false;
    }
    if (roomEngineEvent.roomId === this._desktopRoomId && roomEngineEvent.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._interstitialShowing = false;
    }
  }, "roomEngineEventHandler");
  furnitureLabelEventHandler(roomEngineFurnitureLabelEvent) {
    if (this._roomEngine != null) {
      this._desktop?.furnitureLabelEventHandler(roomEngineFurnitureLabelEvent);
    }
  }
  roomObjectEventHandler = __name((event) => {
    this._desktop?.roomObjectEventHandler(event);
  }, "roomObjectEventHandler");
  roomEventHandler = __name((event) => {
    let roomEngineEvent = event;
    if (!RoomId.isRoomPreviewerId(roomEngineEvent.roomId)) {
      if (this._desktop == null && this._roomSessionManager != null) {
        let session = this._roomSessionManager.getSession(roomEngineEvent.roomId);
        if (session != null) {
          this.createDesktop(session);
        }
      }
      if (roomEngineEvent.type === RoomEngineEvent.ROOM_INITIALIZED && this._desktop != null) {
        let activeCanvasId = this.getActiveCanvasId(roomEngineEvent.roomId);
        this._desktop.createRoomView(activeCanvasId);
        if (this._roomEngine != null && !RoomId.isRoomPreviewerId(roomEngineEvent.roomId)) {
          this._roomEngine.setActiveRoom(roomEngineEvent.roomId);
          this._desktop.initCameraLocation(activeCanvasId);
        }
        if (this._freeFlowChat != null) {
          this._freeFlowChatAttached = true;
          if (this._freeFlowChat.displayObject != null) {
            this._desktop.layoutManager?.getChatContainer()?.setDisplayObject(this._freeFlowChat.displayObject);
          }
        }
        for (let widgetType of [
          RoomWidgetEnum.INFOSTAND_WIDGET,
          RoomWidgetEnum.LOCATION_WIDGET,
          RoomWidgetEnum.ROOM_TOOLS,
        ])
          this.createDesktopWidget(widgetType);
        if (!this._desktop.roomSession?.isSpectatorMode) {
          for (let widgetType of [
            RoomWidgetEnum.ME_MENU_WIDGET,
            RoomWidgetEnum.CHAT_INPUT_WIDGET,
            RoomWidgetEnum.FRIEND_REQUEST,
          ])
            this.createDesktopWidget(widgetType);
          if (this.getBoolean("avatar.widget.enabled")) {
            this.createDesktopWidget(RoomWidgetEnum.AVATAR_INFO);
          }
        }
        for (let widgetType of [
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
          this.createDesktopWidget(widgetType);
        if (!this.getBoolean("memenu.effects.widget.disabled")) {
          this.createDesktopWidget(RoomWidgetEnum.EFFECTS);
        }
        this.createDesktopWidget(RoomWidgetEnum.USER_CHOOSER, this._userChooserState);
        this._isInRoom = true;
        return;
      }
      if (roomEngineEvent.type === RoomEngineEvent.ROOM_ENTRANCE_AFTER_SPECTATE && this._desktop != null) {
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
      if (roomEngineEvent.type === RoomEngineRoomColorEvent.ROOM_COLOR && this._desktop != null) {
        let colorEvent = roomEngineEvent;
        if (colorEvent.bgOnly) {
          this._desktop.setRoomViewColor(16777215, 255);
        } else {
          this._desktop.setRoomViewColor(colorEvent.color, colorEvent.brightness, colorEvent.dimmerLighting);
        }
        return;
      }
      if (roomEngineEvent.type === RoomEngineZoomEvent.ROOM_ZOOM) {
        let zoomEvent = roomEngineEvent;
        if (
          (zoomEvent.isFlipForced && this._roomEngine?.isCinematicCameraActive) ||
          (this._desktop != null && !this._desktop.allowsRoomZoom())
        )
          return;
        let activeRoomId = this._roomEngine?.activeRoomId ?? 0;
        let activeCanvasId = this.getActiveCanvasId(activeRoomId);
        let canvasScale = zoomEvent.level < 1 ? 0.5 : 1 << (Math.min(5, Math.floor(zoomEvent.level)) - 1);
        if (this._desktop != null && !zoomEvent.isFlipForced) {
          this._desktop.animateRoomCanvasScale(canvasScale);
        } else {
          this._roomEngine?.setRoomCanvasScale(
            activeRoomId,
            activeCanvasId,
            canvasScale,
            null,
            null,
            zoomEvent.isFlipForced,
          );
        }
        return;
      }
      if (roomEngineEvent.type === RoomEngineDimmerStateEvent.DIMMER_STATE) {
        this._desktop?.processEvent(event);
        return;
      }
      if (roomEngineEvent.type === RoomEngineHSLColorEnableEvent.ROOM_BACKGROUND_COLOR && this._desktop != null) {
        let hslColorEvent = roomEngineEvent;
        if (hslColorEvent.enable) {
          this._desktop.setRoomBackgroundColor(hslColorEvent.hue, hslColorEvent.saturation, hslColorEvent.lightness);
        } else {
          this._desktop.setRoomBackgroundColor(0, 0, 0);
        }
        return;
      }
      if (roomEngineEvent.type === RoomEngineEvent.ROOM_DISPOSED) {
        this.disposeDesktop();
      }
    }
  }, "roomEventHandler");
  gameEventHandler(event) {
    this._desktop?.processEvent(event);
  }
  createDesktopWidget(widgetType, widgetState = 0) {
    if (this._desktop == null) return;
    let reusable = RoomUI._reuseRoomDesktopWidgetTypes.indexOf(widgetType) !== -1;
    let reusedWidget = reusable ? (this._reusableDesktopWidgets[widgetType] ?? null) : null;
    let widget = this._desktop.createWidget(widgetType, reusable, reusedWidget);
    if (reusable && reusedWidget == null && widget != null) {
      this._reusableDesktopWidgets[widgetType] = widget;
    }
    widget?.initialize(widgetState);
  }
  defineToolbarState(roomSession) {
    if (this._toolbar != null) {
      if (this.getBoolean("nux.lobbies.enabled") && (this._sessionDataManager?.isRealNoob ?? false)) {
        if (roomSession?.isNoobRoom) {
          this._toolbar.setToolbarState(HabboToolbarEnum.TOOLBAR_STATE_NOOB_NOT_HOME);
        } else {
          this._toolbar.setToolbarState(HabboToolbarEnum.TOOLBAR_STATE_NOOB_HOME);
        }
        return;
      }
      this._toolbar.setToolbarState(HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW);
    }
  }
  onPerkAllowances = __name((event) => {
    if (this._freeFlowChat != null && this._isInRoom && !this._freeFlowChatAttached) {
      setTimeout(() => this.delayedAddToStageFreeFlowChat(), 250);
    }
    if (this._isInRoom && this._desktop != null) {
      this._desktop.processEvent(
        new RoomDesktopMouseZoomEnableEvent(event.getParser().isPerkAllowed(PerkEnum.MOUSE_ZOOM)),
      );
    }
  }, "onPerkAllowances");
  delayedAddToStageFreeFlowChat() {
    if (this._desktop != null && this._freeFlowChat?.displayObject != null) {
      this._desktop.layoutManager?.getChatContainer()?.setDisplayObject(this._freeFlowChat.displayObject);
      this._freeFlowChatAttached = true;
    }
  }
};
