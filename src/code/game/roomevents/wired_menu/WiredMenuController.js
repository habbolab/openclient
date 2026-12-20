var WiredMenuController = class WiredMenuController extends Component {
  static {
    __name(this, "WiredMenuController");
  }
  static SHOW_NOTIFICATION_FOR_ERROR = [WiredMenuErrorMessageParser.ERROR_RATE_LIMITED];
  _roomEvents;
  _view = null;
  _messageEvents;
  _canModify = false;
  _canRead = false;
  _variableManagementOverviewController;
  _variableManagementDetailController;
  _roomLogListController;
  _wiredMenuButton = false;
  _wiredInspectButton = false;
  _playTestMode = false;
  _wiredWhisperDisabled = false;
  _uiStyle = "volter";
  _previewerDisposed = false;
  constructor(roomEvents, t, r = 0, assetLibraryCollection = null) {
    super(t, r, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._messageEvents = [
      new WiredPermissionsEvent((event) => this.onWiredPermissions(event)),
      new AccountPreferencesEvent((event) => this.onAccountPreferences(event)),
      new YouAreControllerMessageEvent((event) => this.onControllerMessageEvent(event)),
      new WiredMenuErrorEvent((event) => this.onWiredMenuErrorEvent(event)),
    ];
    for (let s of this._messageEvents) this.addMessageEvent(s);
    this._variableManagementOverviewController = new VariableManagementOverviewController(
      roomEvents,
      t,
      0,
      assetLibraryCollection,
    );
    this._variableManagementDetailController = new VariableManagementDetailController(
      roomEvents,
      t,
      0,
      assetLibraryCollection,
    );
    this._roomLogListController = new WiredRoomLogListController(roomEvents, t, 0, assetLibraryCollection);
  }
  get dependencies() {
    let e = __name((r) => this.roomEventHandler(r), "roomEventHandlerCallback");
    let t = __name((r) => this.roomSessionEventHandler(r), "roomSessionEventHandlerCallback");
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communicationManager) => {
          this._communicationManager = communicationManager;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        false,
        [{ type: RoomEngineEvent.ROOM_DISPOSED, callback: e }],
      ),
      new ComponentDependency(new IIDHabboRoomSessionManager(), null, false, [
        { type: RoomSessionEvent.STARTED, callback: t },
      ]),
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker(this);
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get linkPattern() {
    return "wiredmenu/";
  }
  get localizationManager() {
    return this._localizationManager;
  }
  get windowManager() {
    return this._windowManager;
  }
  get roomEvents() {
    return this._roomEvents;
  }
  get variablesSynchronizer() {
    return this._roomEvents.variablesSynchronizer;
  }
  get roomLogListController() {
    return this._roomLogListController;
  }
  get view() {
    return this._view;
  }
  get isEnabled() {
    return this.getBoolean("wired.menu.enabled");
  }
  get hasReadPermission() {
    return this.isRoomOwnerOrStaff() ? true : this._canRead;
  }
  get hasWritePermission() {
    return this.isRoomOwnerOrStaff() ? true : this._canModify;
  }
  get wiredMenuButton() {
    return this._wiredMenuButton;
  }
  set wiredMenuButton(wiredMenuButton) {
    this._wiredMenuButton = wiredMenuButton;
    this._roomEvents.events.dispatchEvent?.(new WiredMenuEvent(WiredMenuEvent.WIRED_MENU_BUTTON_PREFERENCE_CHANGED));
  }
  get wiredInspectButton() {
    return this._wiredInspectButton;
  }
  set wiredInspectButton(wiredInspectButton) {
    this._wiredInspectButton = wiredInspectButton;
  }
  get wiredWhisperDisabled() {
    return this._wiredWhisperDisabled;
  }
  set wiredWhisperDisabled(wiredWhisperDisabled) {
    this._wiredWhisperDisabled = wiredWhisperDisabled;
  }
  get uiStyle() {
    return this._uiStyle;
  }
  set uiStyle(uiStyle) {
    if (uiStyle !== this._uiStyle) {
      this._uiStyle = uiStyle;
      if (this.getBoolean("wired.ui_picker_enabled")) {
        this._roomEvents.wiredCtrl.setPreferredWiredStyleByName(this._uiStyle === "" ? "volter" : this._uiStyle);
      }
    }
  }
  get playTestMode() {
    return this._playTestMode;
  }
  linkReceived(e) {
    if (!this.isEnabled || !this.hasReadPermission) {
      this.windowManager.alert("${wiredmenu.invalid_room.title}", "${wiredmenu.invalid_room.desc}", 0, null);
      return;
    }
    let t = e.split("/");
    if (!(t.length < 2)) {
      if (t[1] === "open") {
        this.showView();
        if (t.length >= 3) {
          this.view.selectTab(t[2]);
          if (t[2] === WiredMenuTabConfigs.TAB_INSPECTION_ID) {
            this.routeInspectionLink(e);
          } else {
            if (t[2] === WiredMenuTabConfigs.TAB_OVERVIEW_ID) {
              this.routeOverviewLink(e);
            }
          }
        }
      }
      if (t[1] === "logs") {
        if (!this.isShowing()) {
          this.showView();
          this.view.selectTab(WiredMenuTabConfigs.TAB_MONITOR_ID);
        }
        if (this._roomLogListController.view == null || !this._roomLogListController.view.isShowing()) {
          this._roomLogListController.send(new WiredGetRoomLogsComposer(1, WiredRoomLogsConfig.PAGE_SIZE, -1, -1, ""));
        } else {
          this._roomLogListController.view.activate();
        }
      }
    }
  }
  routeInspectionLink(e) {
    let t = e.split("/");
    if (t.length < 5) return;
    let activeTab = this.view.activeTab;
    if (activeTab == null) return;
    let a = Number.parseInt(t[4], 10);
    if (t[3] === String(WiredObjectInspectionData.INSPECTION_TYPE_FURNI)) {
      activeTab.inspectFurni(a, true);
    } else {
      if (t[3] === String(WiredObjectInspectionData.INSPECTION_TYPE_USER)) {
        activeTab.inspectUser(a, true);
      }
    }
  }
  routeOverviewLink(e) {
    let t = e.split("/");
    if (t.length < 4) return;
    let activeTab = this.view.activeTab;
    activeTab?.jumpToVariableByName(t[3]);
  }
  toggleView() {
    if (this.isShowing()) {
      this.hideView();
    } else {
      this.showView();
    }
  }
  isRoomOwnerOrStaff() {
    if (this._roomEvents.roomSession == null) return false;
    let t = this._sessionDataManager.hasSecurity(SecurityLevelEnum.EMPLOYEE);
    let isRoomOwner = this._roomEvents.roomSession.isRoomOwner;
    return t || isRoomOwner;
  }
  send(messageComposer) {
    this._communicationManager.connection.send(messageComposer);
  }
  addMessageEvent(messageEvent) {
    if (this._communicationManager != null) {
      this._communicationManager.addHabboConnectionMessageEvent(messageEvent);
    }
  }
  removeMessageEvent(messageEvent) {
    if (this._communicationManager != null) {
      this._communicationManager.removeHabboConnectionMessageEvent(messageEvent);
    }
  }
  setPlayTestMode(playTestMode, t = false, r = false) {
    let roomSession = this._roomEvents.roomSession;
    if (roomSession != null) {
      roomSession.playTestMode = playTestMode;
    }
    if (this._playTestMode !== playTestMode && t) {
      this._playTestMode = playTestMode;
      let s = `wiredmenu.settings.preferences.notification.playtest.${playTestMode ? "enabled" : "disabled"}`;
      this._roomEvents.notifications.addItem(
        this.localizationManager.getLocalization(s),
        NotificationType.INFO,
        "icon_wired_notification_png",
        "wiredmenu/open/settings",
      );
      if (r && (this.sendPreferences(), this._view != null)) {
        let activeTab = this._view.activeTab;
        if (activeTab == null) return;
        activeTab.updatePreferencesUI();
      }
    } else if (!t) {
      this._playTestMode = playTestMode;
    }
  }
  furniSelected(e) {
    if (!(!this.isEnabled || this._view == null || this._view.disposed)) {
      if (this._view.activeTabId === WiredMenuTabConfigs.TAB_INSPECTION_ID) {
        this._view.activeTab.inspectFurni(e);
      }
    }
  }
  userSelected(e) {
    if (!(!this.isEnabled || this._view == null || this._view.disposed)) {
      if (this._view.activeTabId === WiredMenuTabConfigs.TAB_INSPECTION_ID) {
        this._view.activeTab.inspectUser(e);
      }
    }
  }
  sendPreferences() {
    this.send(
      new WiredSetPreferencesMessageComposer(
        this.wiredMenuButton,
        this.wiredInspectButton,
        this.playTestMode,
        this.wiredWhisperDisabled,
        this.uiStyle,
      ),
    );
  }
  hasUIOpen() {
    return this._view != null && this._view.isShowing();
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._previewerDisposed = true;
      this._variableManagementOverviewController?.dispose();
      this._variableManagementOverviewController = null;
      this._variableManagementDetailController?.dispose();
      this._variableManagementDetailController = null;
      this._roomLogListController?.dispose();
      this._roomLogListController = null;
      this._view?.dispose();
      this._view = null;
      for (let e of this._messageEvents ?? []) this.removeMessageEvent(e);
      this._messageEvents = null;
      this._communicationManager = null;
      this._sessionDataManager = null;
      this._windowManager = null;
      this._localizationManager = null;
      this._roomEngine = null;
      this._roomEvents = null;
      super.dispose();
    }
  }
  showView() {
    if (!(!this.isEnabled || !this.hasReadPermission)) {
      if (this._view == null || this._view.disposed) {
        this._view = new WiredMenuView(this, this._windowManager);
        this._view.initialize();
      }
      this._view.show();
    }
  }
  hideView() {
    if (!(this._view == null || this._view.disposed)) {
      this._view.hide();
    }
  }
  isShowing() {
    return this._view != null && !this._view.disposed && this._view.isShowing();
  }
  roomEventHandler = __name((e) => {
    if (this._roomEngine != null && e.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._view?.dispose();
      this._view = null;
    }
  }, "roomEventHandler");
  onWiredPermissions(wiredPermissionsEvent) {
    let t = ClassUtils.getParserAs(wiredPermissionsEvent, WiredPermissionsMessageParser);
    if (t == null) return;
    let hasReadPermission = this.hasReadPermission;
    let hasWritePermission = this.hasWritePermission;
    this._canModify = t.canModify;
    this._canRead = t.canRead;
    if (hasReadPermission !== this.hasReadPermission || hasWritePermission !== this.hasWritePermission) {
      this.events.dispatchEvent(new WiredMenuEvent(WiredMenuEvent.PERMISSIONS_CHANGED));
    }
    if (this._view != null && !this._view.disposed) {
      if (this._canRead) {
        this._view.permissionsUpdated();
      } else {
        this._view.dispose();
        this._view = null;
      }
    }
    this._roomEvents.wiredChest.onPermissionsChanged();
  }
  onAccountPreferences(accountPreferencesEvent) {
    let t = ClassUtils.getParserAs(accountPreferencesEvent, AccountPreferencesParser);
    if (t != null) {
      this._wiredMenuButton = t.wiredMenuButton;
      this._wiredInspectButton = t.wiredInspectButton;
      this.setPlayTestMode(t.playTestMode);
      this._wiredWhisperDisabled = t.wiredWhisperDisabled;
      this.uiStyle = t._r1916d89907795e;
    }
  }
  onControllerMessageEvent(messageEvent) {
    if (this._roomEvents.roomSession != null && this._playTestMode) {
      this._roomEvents.notifications.addItem(
        this.localizationManager.getLocalization("wiredmenu.settings.preferences.notification.playtest"),
        NotificationType.INFO,
        "icon_wired_notification_png",
        "wiredmenu/open/settings",
      );
    }
  }
  onWiredMenuErrorEvent(wiredMenuErrorEvent) {
    let t = ClassUtils.getParserAs(wiredMenuErrorEvent, WiredMenuErrorMessageParser);
    if (!(t == null || WiredMenuController.SHOW_NOTIFICATION_FOR_ERROR.indexOf(t.errorCode) === -1)) {
      this._roomEvents.notifications.addItem(
        `\${wiredmenu.error_message.${t.errorCode}}`,
        NotificationType.INFO,
        "icon_wired_error_png",
      );
    }
  }
  roomSessionEventHandler = __name((e) => {
    if (e.type === RoomSessionEvent.STARTED) {
      e.session.playTestMode = this._playTestMode;
    }
  }, "roomSessionEventHandler");
};
