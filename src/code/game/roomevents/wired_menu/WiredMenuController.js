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
  constructor(roomEvents, context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._messageEvents = [
      new WiredPermissionsEvent((event) => this.onWiredPermissions(event)),
      new AccountPreferencesEvent((event) => this.onAccountPreferences(event)),
      new YouAreControllerMessageEvent((event) => this.onControllerMessageEvent(event)),
      new WiredMenuErrorEvent((event) => this.onWiredMenuErrorEvent(event)),
    ];
    for (let messageEvent of this._messageEvents) this.addMessageEvent(messageEvent);
    this._variableManagementOverviewController = new VariableManagementOverviewController(
      roomEvents,
      context,
      0,
      assetLibraryCollection,
    );
    this._variableManagementDetailController = new VariableManagementDetailController(
      roomEvents,
      context,
      0,
      assetLibraryCollection,
    );
    this._roomLogListController = new WiredRoomLogListController(roomEvents, context, 0, assetLibraryCollection);
  }
  get dependencies() {
    let roomEventCallback = __name((event) => this.roomEventHandler(event), "roomEventHandlerCallback");
    let roomSessionEventCallback = __name(
      (event) => this.roomSessionEventHandler(event),
      "roomSessionEventHandlerCallback",
    );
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
        [{ type: RoomEngineEvent.ROOM_DISPOSED, callback: roomEventCallback }],
      ),
      new ComponentDependency(new IIDHabboRoomSessionManager(), null, false, [
        { type: RoomSessionEvent.STARTED, callback: roomSessionEventCallback },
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
  linkReceived(link) {
    if (!this.isEnabled || !this.hasReadPermission) {
      this.windowManager.alert("${wiredmenu.invalid_room.title}", "${wiredmenu.invalid_room.desc}", 0, null);
      return;
    }
    let parts = link.split("/");
    if (!(parts.length < 2)) {
      if (parts[1] === "open") {
        this.showView();
        if (parts.length >= 3) {
          this.view.selectTab(parts[2]);
          if (parts[2] === WiredMenuTabConfigs.TAB_INSPECTION_ID) {
            this.routeInspectionLink(link);
          } else {
            if (parts[2] === WiredMenuTabConfigs.TAB_OVERVIEW_ID) {
              this.routeOverviewLink(link);
            }
          }
        }
      }
      if (parts[1] === "logs") {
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
  routeInspectionLink(link) {
    let parts = link.split("/");
    if (parts.length < 5) return;
    let activeTab = this.view.activeTab;
    if (activeTab == null) return;
    let objectId = Number.parseInt(parts[4], 10);
    if (parts[3] === String(WiredObjectInspectionData.INSPECTION_TYPE_FURNI)) {
      activeTab.inspectFurni(objectId, true);
    } else {
      if (parts[3] === String(WiredObjectInspectionData.INSPECTION_TYPE_USER)) {
        activeTab.inspectUser(objectId, true);
      }
    }
  }
  routeOverviewLink(link) {
    let parts = link.split("/");
    if (parts.length < 4) return;
    let activeTab = this.view.activeTab;
    activeTab?.jumpToVariableByName(parts[3]);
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
    let isStaff = this._sessionDataManager.hasSecurity(SecurityLevelEnum.EMPLOYEE);
    let isRoomOwner = this._roomEvents.roomSession.isRoomOwner;
    return isStaff || isRoomOwner;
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
  setPlayTestMode(playTestMode, showNotification = false, sendToServer = false) {
    let roomSession = this._roomEvents.roomSession;
    if (roomSession != null) {
      roomSession.playTestMode = playTestMode;
    }
    if (this._playTestMode !== playTestMode && showNotification) {
      this._playTestMode = playTestMode;
      let localizationKey = `wiredmenu.settings.preferences.notification.playtest.${playTestMode ? "enabled" : "disabled"}`;
      this._roomEvents.notifications.addItem(
        this.localizationManager.getLocalization(localizationKey),
        NotificationType.INFO,
        "icon_wired_notification_png",
        "wiredmenu/open/settings",
      );
      if (sendToServer && (this.sendPreferences(), this._view != null)) {
        let activeTab = this._view.activeTab;
        if (activeTab == null) return;
        activeTab.updatePreferencesUI();
      }
    } else if (!showNotification) {
      this._playTestMode = playTestMode;
    }
  }
  furniSelected(furniId) {
    if (!(!this.isEnabled || this._view == null || this._view.disposed)) {
      if (this._view.activeTabId === WiredMenuTabConfigs.TAB_INSPECTION_ID) {
        this._view.activeTab.inspectFurni(furniId);
      }
    }
  }
  userSelected(userId) {
    if (!(!this.isEnabled || this._view == null || this._view.disposed)) {
      if (this._view.activeTabId === WiredMenuTabConfigs.TAB_INSPECTION_ID) {
        this._view.activeTab.inspectUser(userId);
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
      for (let messageEvent of this._messageEvents ?? []) this.removeMessageEvent(messageEvent);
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
  roomEventHandler = __name((event) => {
    if (this._roomEngine != null && event.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._view?.dispose();
      this._view = null;
    }
  }, "roomEventHandler");
  onWiredPermissions(wiredPermissionsEvent) {
    let parser = ClassUtils.getParserAs(wiredPermissionsEvent, WiredPermissionsMessageParser);
    if (parser == null) return;
    let hasReadPermission = this.hasReadPermission;
    let hasWritePermission = this.hasWritePermission;
    this._canModify = parser.canModify;
    this._canRead = parser.canRead;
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
    let parser = ClassUtils.getParserAs(accountPreferencesEvent, AccountPreferencesParser);
    if (parser != null) {
      this._wiredMenuButton = parser.wiredMenuButton;
      this._wiredInspectButton = parser.wiredInspectButton;
      this.setPlayTestMode(parser.playTestMode);
      this._wiredWhisperDisabled = parser.wiredWhisperDisabled;
      this.uiStyle = parser._r1916d89907795e;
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
    let parser = ClassUtils.getParserAs(wiredMenuErrorEvent, WiredMenuErrorMessageParser);
    if (!(parser == null || WiredMenuController.SHOW_NOTIFICATION_FOR_ERROR.indexOf(parser.errorCode) === -1)) {
      this._roomEvents.notifications.addItem(
        `\${wiredmenu.error_message.${parser.errorCode}}`,
        NotificationType.INFO,
        "icon_wired_error_png",
      );
    }
  }
  roomSessionEventHandler = __name((event) => {
    if (event.type === RoomSessionEvent.STARTED) {
      event.session.playTestMode = this._playTestMode;
    }
  }, "roomSessionEventHandler");
};
