var MeMenuWidget = class MeMenuWidget extends RoomWidgetBase {
  static {
    __name(this, "MeMenuWidget");
  }
  static MAIN_VIEW = "me_menu_top_view";
  static MY_CLOTHES_VIEW = "me_menu_my_clothes_view";
  static DANCE_MOVES_VIEW = "me_menu_dance_moves_view";
  static SETTINGS_VIEW = "me_menu_settings_view";
  static SOUND_SETTINGS_VIEW = "me_menu_sound_settings";
  static DEFAULT_VIEW_LOCATION_BOTTOM = new FlashPoint(95, 440);
  _currentView = null;
  _mainWindow = null;
  _habboClubDays = 0;
  _habboClubPeriods = 0;
  _clubPastPeriodCount = 0;
  _allowHabboClubDances = false;
  _habboClubLevel = 0;
  _hasEffectOn = false;
  _isAvatarDancing = false;
  _isActive = false;
  _isMinimailEnabled = false;
  _creditBalance = 0;
  _isGameMode = false;
  _config;
  _userId = 0;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager, config) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._config = config;
    if (ExternalInterface.available) {
      this._isMinimailEnabled = config?.getBoolean("client.minimail.embed.enabled") ?? false;
    }
    if (roomWidgetHandler) {
      roomWidgetHandler.widget = this;
    }
    this.changeView(MeMenuWidget.MAIN_VIEW);
    this.hide();
  }
  dispose() {
    if (!this.disposed) {
      this.hide();
      this._currentView?.dispose();
      this._currentView = null;
      this._mainWindow = null;
      this._config = null;
      super.dispose();
    }
  }
  get handler() {
    return this._handler;
  }
  get mainWindow() {
    return this._mainWindow;
  }
  get allowHabboClubDances() {
    return this._allowHabboClubDances;
  }
  get isHabboClubActive() {
    return this._habboClubDays > 0;
  }
  get habboClubDays() {
    return this._habboClubDays;
  }
  get habboClubPeriods() {
    return this._habboClubPeriods;
  }
  get habboClubLevel() {
    return this._habboClubLevel;
  }
  get isMinimailEnabled() {
    return this._isMinimailEnabled;
  }
  get config() {
    return this._config;
  }
  get hasEffectOn() {
    return this._hasEffectOn;
  }
  get isAvatarDancing() {
    return this._isAvatarDancing;
  }
  set isAvatarDancing(isAvatarDancing) {
    this._isAvatarDancing = isAvatarDancing;
  }
  get userId() {
    return this._userId;
  }
  get unreadMiniMailMessageCount() {
    return this.handler.container?.messenger?.getOnlineIndicatorPreference() ?? 0;
  }
  changeView(e) {
    let t = null;
    switch (e) {
      case MeMenuWidget.MAIN_VIEW:
        t = new MeMenuMainView(this.config);
        break;
      case MeMenuWidget.DANCE_MOVES_VIEW:
        t = new MeMenuDanceView();
        break;
      case MeMenuWidget.SETTINGS_VIEW:
        t = new MeMenuSettingsMenuView();
        break;
      case MeMenuWidget.SOUND_SETTINGS_VIEW:
        t = new MeMenuSoundSettingsView();
        break;
      default:
        break;
    }
    if (t != null) {
      this._currentView?.dispose();
      this._currentView = t;
      this._currentView.init(this, e);
      let mainContainer = this.mainContainer;
      if (mainContainer != null && this._currentView.window != null) {
        for (; mainContainer.numChildren > 0;) mainContainer.removeChildAt(0);
        mainContainer.addChildAt(this._currentView.window, 0);
      }
      if (this._mainWindow != null) {
        this._mainWindow.visible = true;
        this._mainWindow.activate();
      }
    }
    this.updateSize();
  }
  updateSize() {
    if (this._currentView?.window == null || this._mainWindow == null) return;
    let e = 5;
    let window = this._currentView.window;
    let mainContainer = this.mainContainer;
    if (mainContainer != null)
      if (
        ((window.position = new FlashPoint(e, e)),
        (mainContainer.width = window.width + e * 2),
        (mainContainer.height = window.height + e * 2),
        (this._config?.getBoolean("simple.memenu.enabled") ?? false) && this.handler.container?.toolbar != null)
      ) {
        let rect = this.handler.container.toolbar.getRect();
        this._mainWindow.x = rect.right + e;
        this._mainWindow.y = rect.bottom - this._mainWindow.height;
      } else {
        this._mainWindow.x = MeMenuWidget.DEFAULT_VIEW_LOCATION_BOTTOM.x;
        this._mainWindow.y = MeMenuWidget.DEFAULT_VIEW_LOCATION_BOTTOM.y - mainContainer.height;
      }
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetMiniMailUpdateEvent.NEW_MESSAGE_NOTIFICATION, this.onMiniMailUpdate);
      eventDispatcher.addEventListener?.(RoomWidgetMiniMailUpdateEvent.UNREAD_MINI_MAIL, this.onMiniMailUpdate);
      eventDispatcher.addEventListener?.(RoomWidgetWaveUpdateEvent.WAVE_UPDATE, this.onWaveEvent);
      eventDispatcher.addEventListener?.(RoomWidgetDanceUpdateEvent.UPDATE_DANCE, this.onDanceEvent);
      eventDispatcher.addEventListener?.(RoomWidgetUpdateEffectsUpdateEvent.UPDATE_EFFECTS, this.onUpdateEffects);
      eventDispatcher.addEventListener?.(
        RoomWidgetToolbarClickedUpdateEvent.REQUEST_ME_MENU_TOOLBAR_CLICKED_EVENT,
        this.onToolbarClicked,
      );
      eventDispatcher.addEventListener?.(
        RoomWidgetAvatarEditorUpdateEvent.AVATAR_EDITOR_CLOSED,
        this.onAvatarEditorClosed,
      );
      eventDispatcher.addEventListener?.(RoomWidgetAvatarEditorUpdateEvent.HIDE_AVATAR_EDITOR, this.onHideAvatarEditor);
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.onAvatarDeselected);
      eventDispatcher.addEventListener?.(RoomWidgetHabboClubUpdateEvent.HABBO_CLUB, this.onHabboClubEvent);
      eventDispatcher.addEventListener?.(RoomWidgetUserInfoUpdateEvent.OWN_USER, this.onUserInfo);
      eventDispatcher.addEventListener?.(RoomWidgetSettingsUpdateEvent.SETTINGS, this.onSettingsUpdate);
      eventDispatcher.addEventListener?.(RoomWidgetTutorialEvent.AVATAR_EDITOR_TUTORIAL_START, this.onTutorialEvent);
      eventDispatcher.addEventListener?.(RoomWidgetTutorialEvent.AE_HIGHLIGHT, this.onTutorialEvent);
      eventDispatcher.addEventListener?.(RoomWidgetPurseUpdateEvent.CREDIT_BALANCE, this.onCreditBalance);
      eventDispatcher.addEventListener?.(RoomWidgetRoomEngineUpdateEvent.NORMAL_MODE, this.onNormalMode);
      eventDispatcher.addEventListener?.(RoomWidgetRoomEngineUpdateEvent.GAME_MODE, this.onGameMode);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(
        RoomWidgetMiniMailUpdateEvent.NEW_MESSAGE_NOTIFICATION,
        this.onMiniMailUpdate,
      );
      eventDispatcher.removeEventListener?.(RoomWidgetMiniMailUpdateEvent.UNREAD_MINI_MAIL, this.onMiniMailUpdate);
      eventDispatcher.removeEventListener?.(RoomWidgetWaveUpdateEvent.WAVE_UPDATE, this.onWaveEvent);
      eventDispatcher.removeEventListener?.(RoomWidgetDanceUpdateEvent.UPDATE_DANCE, this.onDanceEvent);
      eventDispatcher.removeEventListener?.(RoomWidgetUpdateEffectsUpdateEvent.UPDATE_EFFECTS, this.onUpdateEffects);
      eventDispatcher.removeEventListener?.(
        RoomWidgetToolbarClickedUpdateEvent.REQUEST_ME_MENU_TOOLBAR_CLICKED_EVENT,
        this.onToolbarClicked,
      );
      eventDispatcher.removeEventListener?.(
        RoomWidgetAvatarEditorUpdateEvent.AVATAR_EDITOR_CLOSED,
        this.onAvatarEditorClosed,
      );
      eventDispatcher.removeEventListener?.(
        RoomWidgetAvatarEditorUpdateEvent.HIDE_AVATAR_EDITOR,
        this.onHideAvatarEditor,
      );
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.onAvatarDeselected);
      eventDispatcher.removeEventListener?.(RoomWidgetHabboClubUpdateEvent.HABBO_CLUB, this.onHabboClubEvent);
      eventDispatcher.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.OWN_USER, this.onUserInfo);
      eventDispatcher.removeEventListener?.(RoomWidgetSettingsUpdateEvent.SETTINGS, this.onSettingsUpdate);
      eventDispatcher.removeEventListener?.(RoomWidgetTutorialEvent.AVATAR_EDITOR_TUTORIAL_START, this.onTutorialEvent);
      eventDispatcher.removeEventListener?.(RoomWidgetTutorialEvent.AE_HIGHLIGHT, this.onTutorialEvent);
      eventDispatcher.removeEventListener?.(RoomWidgetPurseUpdateEvent.CREDIT_BALANCE, this.onCreditBalance);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomEngineUpdateEvent.NORMAL_MODE, this.onNormalMode);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomEngineUpdateEvent.GAME_MODE, this.onGameMode);
      super.unregisterUpdateEvents(eventDispatcher);
    }
  }
  hide(roomWidgetRoomObjectUpdateEvent = null) {
    if (this._currentView != null) {
      if (
        this._mainWindow != null &&
        this._currentView.window != null &&
        this._mainWindow.windowIsChild(this._currentView.window)
      ) {
        this._mainWindow.removeChild(this._currentView.window);
      }
      this._currentView.dispose();
      this._currentView = null;
    }
    if (this._mainWindow != null) {
      this._mainWindow.visible = false;
    }
    this._isActive = false;
  }
  release() {
    this.hide();
    super.release();
  }
  get mainContainer() {
    if (this._mainWindow == null) {
      let assetByName = this._assets?.getAssetByName("memenu");
      if (assetByName != null) {
        this._mainWindow = this.windowManager?.buildFromXML(assetByName.content);
      }
    }
    return this._mainWindow?.findChildByTag("MAIN_CONTENT");
  }
  onUserInfo = __name((e) => {
    this._userId = e.webID;
  }, "onUserInfo");
  onSettingsUpdate = __name((e) => {
    if (this._isActive && this._currentView?.window?.name === MeMenuWidget.SOUND_SETTINGS_VIEW) {
      this._currentView.updateSettings(e);
    }
  }, "onSettingsUpdate");
  onTutorialEvent = __name((e) => {
    switch (e.type) {
      case RoomWidgetTutorialEvent.AE_HIGHLIGHT:
        if (!this._isActive || this._currentView?.window?.name !== MeMenuWidget.MAIN_VIEW) return;
        this._currentView.setIconAssets("clothes_icon", MeMenuWidget.MAIN_VIEW, "clothes_highlighter_blue");
        break;
      case RoomWidgetTutorialEvent.AVATAR_EDITOR_TUTORIAL_START:
        this.hide();
        break;
    }
  }, "onTutorialEvent");
  onToolbarClicked = __name((e) => {
    if (this._isActive) {
      if (this._mainWindow != null && WindowToggle.isHiddenByOtherWindows(this._mainWindow)) {
        this._mainWindow.activate();
        return;
      }
      this._isActive = false;
    } else this._isActive = true;
    if (this._isActive) {
      let roomWidgetMeMenuMessage = new RoomWidgetMeMenuMessage(RoomWidgetMeMenuMessage.WIDGET_MESSAGE_ME_MENU_OPENED);
      this.messageListener?.processWidgetMessage(roomWidgetMeMenuMessage);
      this.changeView(MeMenuWidget.MAIN_VIEW);
    } else this.hide();
  }, "onToolbarClicked");
  onUpdateEffects = __name((e) => {
    this._hasEffectOn = false;
    for (let t of e.effects ?? [])
      if (t?.isInUse) {
        this._hasEffectOn = true;
      }
  }, "onUpdateEffects");
  onAvatarDeselected = __name((e) => {
    if (this._currentView?.window?.name !== MeMenuWidget.MY_CLOTHES_VIEW) {
      this.hide();
    }
  }, "onAvatarDeselected");
  onAvatarEditorClosed = __name((e) => {
    if (this._currentView?.window?.name === MeMenuWidget.MY_CLOTHES_VIEW) {
      this.changeView(MeMenuWidget.MAIN_VIEW);
    }
  }, "onAvatarEditorClosed");
  onHideAvatarEditor = __name((e) => {
    if (this._currentView?.window?.name === MeMenuWidget.MY_CLOTHES_VIEW) {
      this.changeView(MeMenuWidget.MAIN_VIEW);
    }
  }, "onHideAvatarEditor");
  onWaveEvent = __name((e) => {}, "onWaveEvent");
  onMiniMailUpdate = __name((e) => {
    this._currentView?.updateUnseenItemCount(
      MeMenuMainView.VIEW_ELEMENT_TYPE_MINI_MAIL,
      this.unreadMiniMailMessageCount,
    );
  }, "onMiniMailUpdate");
  onDanceEvent = __name((e) => {}, "onDanceEvent");
  onHabboClubEvent = __name((e) => {
    let t = e.daysLeft !== this._habboClubDays;
    this._habboClubDays = e.daysLeft;
    this._habboClubPeriods = e.periodsLeft;
    this._clubPastPeriodCount = e.pastPeriods;
    this._allowHabboClubDances = e.allowClubDances;
    t = t || e.clubLevel !== this._habboClubLevel;
    this._habboClubLevel = e.clubLevel;
    if (t && this._currentView?.window != null) {
      this.changeView(this._currentView.window.name);
    }
  }, "onHabboClubEvent");
  onCreditBalance = __name((e) => {
    this._creditBalance = e.balance;
    this.localizations?.registerParameter("widget.memenu.credits", "credits", this._creditBalance.toString());
  }, "onCreditBalance");
  onNormalMode = __name((e) => {
    this._isGameMode = false;
  }, "onNormalMode");
  onGameMode = __name((e) => {
    this._isGameMode = true;
  }, "onGameMode");
};
