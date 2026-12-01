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
  _showAllNotifications = false;
  _uiStyle = "volter";
  _previewerDisposed = false;
  constructor(e, t, r = 0, a = null) {
    super(t, r, a);
    this._roomEvents = e;
    this._messageEvents = [
      new WiredPermissionsEvent((s) => this.onWiredPermissions(s)),
      new AccountPreferencesEvent((s) => this.onAccountPreferences(s)),
      new YouAreControllerMessageEvent((s) => this.onControllerMessageEvent(s)),
      new WiredMenuErrorEvent((s) => this.onWiredMenuErrorEvent(s)),
    ];
    for (let s of this._messageEvents) this.addMessageEvent(s);
    this._variableManagementOverviewController = new VariableManagementOverviewController(e, t, 0, a);
    this._variableManagementDetailController = new VariableManagementDetailController(e, t, 0, a);
    this._roomLogListController = new WiredRoomLogListController(e, t, 0, a);
  }
  get dependencies() {
    let e = __name((r) => this.roomEventHandler(r), "roomEventHandlerCallback");
    let t = __name((r) => this.roomSessionEventHandler(r), "roomSessionEventHandlerCallback");
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (r) => {
          this._communicationManager = r;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (r) => {
        this._sessionDataManager = r;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (r) => {
        this._windowManager = r;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (r) => {
        this._localizationManager = r;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (r) => {
          this._roomEngine = r;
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
  set wiredMenuButton(e) {
    this._wiredMenuButton = e;
    this._roomEvents.events.dispatchEvent?.(new WiredMenuEvent(WiredMenuEvent.WIRED_MENU_BUTTON_PREFERENCE_CHANGED));
  }
  get wiredInspectButton() {
    return this._wiredInspectButton;
  }
  set wiredInspectButton(e) {
    this._wiredInspectButton = e;
  }
  get showAllNotifications() {
    return this._showAllNotifications;
  }
  set showAllNotifications(e) {
    this._showAllNotifications = e;
  }
  get uiStyle() {
    return this._uiStyle;
  }
  set uiStyle(e) {
    if (e !== this._uiStyle) {
      this._uiStyle = e;
      if (this.getBoolean("wired.ui_picker_enabled")) {
        this._roomEvents.wiredCtrl.setPreferredWiredStyleByName(this._uiStyle === "" ? "volter" : this._uiStyle);
      }
    }
  }
  get wiredWhisperDisabled() {
    return this._wiredWhisperDisabled;
  }
  set wiredWhisperDisabled(e) {
    this._wiredWhisperDisabled = e;
    this.sendPreferences();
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
    let r = this.view.activeTab;
    if (r == null) return;
    let a = Number.parseInt(t[4], 10);
    if (t[3] === String(WiredObjectInspectionData.INSPECTION_TYPE_FURNI)) {
      r.inspectFurni(a, true);
    } else {
      if (t[3] === String(WiredObjectInspectionData.INSPECTION_TYPE_USER)) {
        r.inspectUser(a, true);
      }
    }
  }
  routeOverviewLink(e) {
    let t = e.split("/");
    if (t.length < 4) return;
    let r = this.view.activeTab;
    r?.jumpToVariableByName(t[3]);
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
    let r = this._roomEvents.roomSession.isRoomOwner;
    return t || r;
  }
  send(e) {
    this._communicationManager.connection.send(e);
  }
  addMessageEvent(e) {
    if (this._communicationManager != null) {
      this._communicationManager.addHabboConnectionMessageEvent(e);
    }
  }
  removeMessageEvent(e) {
    if (this._communicationManager != null) {
      this._communicationManager.removeHabboConnectionMessageEvent(e);
    }
  }
  setPlayTestMode(e, t = false, r = false) {
    let a = this._roomEvents.roomSession;
    if (a != null) {
      a.playTestMode = e;
    }
    if (this._playTestMode !== e && t) {
      this._playTestMode = e;
      let s = `wiredmenu.settings.preferences.notification.playtest.${e ? "enabled" : "disabled"}`;
      this._roomEvents.notifications.addItem(
        this.localizationManager.getLocalization(s),
        NotificationType.INFO,
        "icon_wired_notification_png",
        "wiredmenu/open/settings",
      );
      if (r && (this.sendPreferences(), this._view != null)) {
        let o = this._view.activeTab;
        if (o == null) return;
        o.updatePreferencesUI();
      }
    } else if (!t) {
      this._playTestMode = e;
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
        this.showAllNotifications,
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
  onWiredPermissions(e) {
    let t = ClassUtils.getParserAs(e, WiredPermissionsMessageParser);
    if (t == null) return;
    let r = this.hasReadPermission;
    let a = this.hasWritePermission;
    this._canModify = t.canModify;
    this._canRead = t.canRead;
    if (r !== this.hasReadPermission || a !== this.hasWritePermission) {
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
  onAccountPreferences(e) {
    let t = ClassUtils.getParserAs(e, AccountPreferencesParser);
    if (t != null) {
      this._wiredMenuButton = t.wiredMenuButton;
      this._wiredInspectButton = t.wiredInspectButton;
      this.setPlayTestMode(t.playTestMode);
      this._wiredWhisperDisabled = t.wiredWhisperDisabled;
      this._showAllNotifications = t.showAllNotifications;
      this.uiStyle = t.wiredUiStyle;
    }
  }
  onControllerMessageEvent(e) {
    if (this._roomEvents.roomSession != null && this._playTestMode) {
      this._roomEvents.notifications.addItem(
        this.localizationManager.getLocalization("wiredmenu.settings.preferences.notification.playtest"),
        NotificationType.INFO,
        "icon_wired_notification_png",
        "wiredmenu/open/settings",
      );
    }
  }
  onWiredMenuErrorEvent(e) {
    let t = ClassUtils.getParserAs(e, WiredMenuErrorMessageParser);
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
