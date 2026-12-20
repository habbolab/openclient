var autoReconnectEnabled = false;
var HabboCommunicationDemo = class extends Component {
  static {
    __name(this, "HabboCommunicationDemo");
  }
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
    this._loginView ??= null;
    this._logoutInProgress ??= false;
    this._externalVariablesUrl ??= "";
    this._incomingMessages ??= null;
    this._communication ??= null;
    this._localization ??= null;
    this._windowManager ??= null;
    this._ssoTicket ??= "";
    this._flashClientUrl ??= "";
    this._loginName ??= "";
    this._password ??= "";
    this._loginProvider ??= null;
    this._disconnected ??= false;
    this._autoLogin ??= false;
    this._reconnecting ??= false;
    this._errorPopupCtrl ??= new ErrorPopupCtrl(e, 0, assetLibraryCollection);
    this._debugAutoHotelLoginStarted ??= false;
    this._debugAutoHotelAccountSelected ??= false;
    e.events.addEventListener?.("unload", this.getBoundCallback("unloading"));
  }
  get communication() {
    return this._communication;
  }
  get windowManager() {
    return this._windowManager;
  }
  set ssoTicket(ssoTicket) {
    this._ssoTicket = ssoTicket;
  }
  set flashClientUrl(flashClientUrl) {
    this._flashClientUrl = flashClientUrl;
  }
  get localization() {
    return this._localization;
  }
  get isRoomViewerMode() {
    return (this.flags & HabboComponentFlags.ROOM_VIEWER_MODE) === HabboComponentFlags.ROOM_VIEWER_MODE;
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboWindowManager(),
        (windowManager) => {
          this._windowManager = windowManager;
        },
        !this.isRoomViewerMode,
      ),
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (localization) => {
          this._localization = localization;
        },
        true,
        [
          { type: FlashEvent.COMPLETE, callback: this.getBoundCallback("onLocalizationsComplete") },
          {
            type: HabboLocalizationEventType.LOCALIZATION_FAILED,
            callback: this.getBoundCallback("onLocalizationFailed"),
          },
        ],
      ),
    ]);
  }
  initComponent() {
    Core.instance?.events?.addEventListener?.(Component.COMPONENT_EVENT_ERROR, this.getBoundCallback("onCoreError"));
    this.context.displayObjectContainer_?.stage?.dispatchEvent?.(new HotelViewEvent(HotelViewEvent.HOTEL_VIEW_READY));
    this._disconnected = false;
    if (this._incomingMessages != null) {
      this._incomingMessages.dispose();
      this._communication?.recreateSocket();
    }
    if (this._communication != null) {
      this._incomingMessages = new IncomingMessages(this, this._communication);
    }
    this.context.events.addEventListener?.(HabboHotelViewEvent.ERROR, this.getBoundCallback("onHotelViewError"));
    this.prepareProperties();
    HabboWebTools.baseUrl = this.getProperty(HabboProperty.URL_PREFIX);
    if (this._autoLogin) {
      this.initWithStoredCredentials();
    } else {
      if (this._ssoTicket !== "") {
        this.initWithSSO(this._ssoTicket);
      } else {
        this.initWithLoginView();
      }
    }
  }
  dispose() {
    Core.instance?.events?.removeEventListener?.(Component.COMPONENT_EVENT_ERROR, this.getBoundCallback("onCoreError"));
    this.context.events.removeEventListener?.("unload", this.getBoundCallback("unloading"));
    this.context.events.removeEventListener?.(HabboHotelViewEvent.ERROR, this.getBoundCallback("onHotelViewError"));
    if (this._loginView != null) {
      this._loginView.removeEventListener(HabboLoginDemoScreen.INIT_LOGIN, this.getBoundCallback("onInitLogin"));
      this._loginView.removeEventListener(
        HabboLoginDemoScreen.AVATAR_SELECTED,
        this.getBoundCallback("onAvatarSelected"),
      );
      this._loginView.removeEventListener(
        HabboLoginDemoScreen.ENVIRONMENT_SELECTED,
        this.getBoundCallback("onEnvironmentSelected"),
      );
      this._loginView.dispose();
      this._loginView = null;
    }
    if (this._incomingMessages != null) {
      this._incomingMessages.dispose();
      this._incomingMessages = null;
    }
    this._localization = null;
    this._communication = null;
    if (this._errorPopupCtrl != null) {
      this._errorPopupCtrl.dispose();
      this._errorPopupCtrl = null;
    }
    super.dispose();
  }
  initGameSocket() {
    this.dispatchLoginStepEvent(HabboCommunicationEvent.INIT);
    if (this._communication) {
      this._communication.mode = HabboConnectionType.NORMAL_MODE;
    }
    if (this._ssoTicket === "") {
      false;
    }
    this._communication?.initConnection(HabboConnectionType.HABBO_MAIN);
  }
  setSSOTicket(ssoTicket) {
    if (ssoTicket !== "" && this._ssoTicket === "") {
      this._ssoTicket = ssoTicket;
      this.initGameSocket();
    }
  }
  sendTryLoginDevelopmentOnly(e, t, r = 0) {
    let a = this._communication?.connection ?? null;
    if (a == null) {
      this._communication?.initConnection(HabboConnectionType.HABBO_MAIN);
      a = this._communication?.connection ?? null;
    }
    a?.send(new TryLoginMessageComposer(e, t, r));
  }
  sendConnectionParameters(connection) {
    connection.send(new VersionCheckMessageComposer(401, this._flashClientUrl, this._externalVariablesUrl));
    let t = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_MACHINE_ID) ?? "";
    let r = CommunicationUtils.generateFingerprint();
    let a = Capabilities.version.split(" ");
    connection.send(new UniqueIDMessageComposer(t, r, a.join("/")));
    if (this._ssoTicket.length > 0) {
      connection.send(new SSOTicketMessageComposer(this._ssoTicket));
      return;
    }
  }
  loginOk() {
    this._disconnected = false;
    if (this._loginView != null) {
      this._loginView.closeLoginWindow();
      this._loginView.dispose();
      this._loginView = null;
    }
    this._reconnecting = false;
  }
  alert(e, t, r) {
    this._windowManager?.alert(e, t, 0, (a, s) => {
      a.dispose();
      if (r != null && s.type === WindowEvent.WINDOW_EVENT_OK) {
        r();
      }
    });
  }
  dispatchLoginStepEvent(e) {
    this.context.events.dispatchEvent?.(new FlashEvent(e));
  }
  onUserList(event) {
    this._loginView?.populateCharacterList(event);
    if (this.debugAutoHotelLoginEnabled && !this._debugAutoHotelAccountSelected && event.length > 0) {
      this._debugAutoHotelAccountSelected = true;
      let timer = new Timer(1e3, 1);
      timer.addEventListener(TimerEvent.TIMER_COMPLETE, () => {
        this._loginView?.selectAccountByName(this.debugAutoHotelAccountName);
      });
      timer.start();
      return;
    }
    if (this._autoLogin) {
      let t = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_CHARACTER_UNIQUE_ID);
      if (this.userExists(event, t)) {
        let timer = new Timer(500, 1);
        timer.addEventListener(TimerEvent.TIMER_COMPLETE, this.getBoundCallback("onAutoSendLogin"));
        timer.start();
      }
    }
  }
  disconnected(e, t, r) {
    this._disconnected = true;
    if (this._loginView == null) {
      let a = t;
      if (a == null || a.length < 6) {
        a = this._localization?.getLocalization(DisconnectReasonEvent.resolveDisconnectedReasonLocalizationKey(e)) ?? a;
      }
      this._localization?.registerParameter("connection.login.logged_out", "reason", e.toString());
      this._localization?.registerParameter("connection.login.logged_out", "reasonName", a);
      this.alert(
        DisconnectReasonEvent.resolveDisconnectedReasonLocalizationKey(e),
        "${connection.login.logged_out}",
        r,
      );
      return;
    }
    this.onBufferedDisconnected(e, t);
  }
  handleErrorMessage(e, t) {
    switch (e) {
      case 0:
        this.localization.registerParameter("connection.server.error.desc", "errorCode", String(e));
        this.alert("${connection.server.error.title}", "${connection.server.error.desc}");
        break;
      case 1001:
      case 1002:
      case 1003:
      case 1004:
      case 1005:
      case 1006:
      case 1007:
      case 1008:
      case 1009:
      case 1010:
      case 1011:
      case 1012:
      case 1013:
      case 1014:
      case 1015:
      case 1016:
      case 1017:
      case 1018:
      case 1019:
        this._communication?.connection?.close();
        break;
      case 4013:
        this.alert("${connection.room.maintenance.title}", "${connection.room.maintenance.desc}");
        break;
      default:
        this.localization.registerParameter("connection.server.error.desc", "errorCode", String(e));
        this.alert("${connection.server.error.title}", "${connection.server.error.desc}");
        break;
    }
  }
  handleLoginFailedHotelClosedMessage(e, t) {
    this._loginView?.showDisconnectedWithText(DisconnectReasonEvent.HOTEL_CLOSED);
  }
  prepareProperties() {
    this._localization?.loadDefaultEmbedLocalizations("en");
    this._loginName = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_LOGIN_NAME) ?? "";
    this._password = CommunicationUtils.restorePassword() ?? "";
    let e = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT) ?? "";
    this._autoLogin =
      CommunicationUtils.readSOLBoolean(CommunicationUtils.SOL_PROPERTY_REMEMBER_LOGIN) ||
      CommunicationUtils.forcedAutoLoginEnabled;
    CommunicationUtils.forcedAutoLoginEnabled = false;
    let t = (this.getProperty(HabboProperty.LIVE_ENVIRONMENTS) || "").split("/").filter((a) => a !== "");
    let property = this.getProperty("dev.environment.list");
    if (property !== "") {
      t = t.concat(property.split("/").filter((a) => a !== ""));
    }
    if (e !== "" && !t.includes(e)) {
      e = "";
      CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, null);
    }
    if (e !== "") {
      this.initEnvironment(e);
    }
    this._ssoTicket = this.getProperty(HabboProperty.SSO_TOKEN);
    this._flashClientUrl = this.getProperty(HabboProperty.CLIENT_URL);
    this._externalVariablesUrl = this.getProperty(HabboProperty.EXTERNAL_VARIABLES);
  }
  initWithStoredCredentials() {
    if (this._communication) {
      this._communication.mode = HabboConnectionType.NORMAL_MODE;
    }
    this._loginView?.showLoadingScreen();
    this.initEnvironment(CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT) ?? "");
  }
  initWithSSO(ssoTicket) {
    this._ssoTicket = ssoTicket;
    if (this._communication) {
      this._communication.mode = HabboConnectionType.NORMAL_MODE;
    }
    this.initGameSocket();
  }
  initWithLoginView() {
    // patch 079-ticket-later
    if (ocLogin.later(globalThis.__GAME_SESSION__)) return ocLogin.wait((ticket) => this.initWithSSO(ticket), this._windowManager, this._localization);
    // end patch 079-ticket-later
    if (this._windowManager != null && !this.isRoomViewerMode) {
      Core.crash("Login without an SSO ticket is not supported", Core.ERROR_CATEGORY_COMMMUNICATION_INIT);
    }
  }
  get debugAutoHotelLoginEnabled() {
    return false;
  }
  get debugAutoHotelAccountName() {
    return this.getProperty("debug.auto.hotel.account");
  }
  onInitLogin(event) {
    if (this._loginView?.useWebApi) {
      this._communication?.getHabboWebApiSession()?.login(this._loginView.name, this._loginView.password);
    } else {
      this.initGameSocket();
    }
  }
  onAvatarSelected(event) {
    if (this._loginView?.useWebApi) {
      let habboWebApiSession = this._communication?.getHabboWebApiSession();
      let selectedAccount = this._loginView.selectedAccount;
      if (selectedAccount != null) {
        habboWebApiSession?.selectAvatar(selectedAccount.uniqueId);
      }
    } else if (this._loginView != null) {
      this.sendTryLoginDevelopmentOnly(this._loginView.name, this._loginView.password, this._loginView.avatarId);
    }
  }
  onEnvironmentSelected(event) {
    this.initEnvironment(this._loginView?.selectedEnvironment ?? "");
  }
  initEnvironment(e) {
    this.setProperty(HabboProperty.ENVIRONMENT_ID, e);
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, e);
    this.updateEnvironmentVariables(e);
    this._communication?.updateHostParameters();
    this._communication?.resetHabboWebApiSession();
    this._localization?.loadDefaultEmbedLocalizations(e);
    if (this._loginView != null) {
      if (this._loginView.useWebApi) {
        this._loginProvider?.init(this._communication);
      } else {
        this._loginView.environmentReady();
      }
    }
  }
  onLocalizationsComplete(event) {}
  onLocalizationFailed(event) {}
  unloading(event) {
    this._logoutInProgress = true;
  }
  onAutoSendLogin(timerEvent) {
    let t = CommunicationUtils.readSOLInteger(CommunicationUtils.SOL_PROPERTY_CHARACTER_ID);
    this.sendTryLoginDevelopmentOnly(this._loginName, this._password, Number.isNaN(t) ? 0 : t);
  }
  userExists(e, t) {
    return e.some((r) => r.uniqueId === t);
  }
  onBufferedDisconnected(e, t) {
    if (e === DisconnectReasonEvent.INCORRECT_PASSWORD) {
      this._loginView?.showInvalidLoginError(null);
      return;
    }
    let r = this._loginName.length > 0 && this._password.length > 0;
    let s =
      CommunicationUtils.readSOLString(
        CommunicationUtils.SOL_PROPERTY_LOGIN_METHOD,
        CommunicationUtils.LOGIN_METHOD_HABBO,
      ) === CommunicationUtils.LOGIN_METHOD_FACEBOOK;
    if (e !== DisconnectReasonEvent.DISCONNECTED || (!r && !s) || !autoReconnectEnabled) {
      this._loginView?.showDisconnected(e, t);
      this._communication?.disconnect();
    } else {
      this._reconnecting = true;
      CommunicationUtils.forcedAutoLoginEnabled = true;
      this.initComponent();
    }
  }
  onCoreError(errorEvent) {
    switch (errorEvent.category) {
      case Core.ERROR_CATEGORY_CONNECT_TO_PROXY:
      case Core.ERROR_CATEGORY_COMMMUNICATION_INIT:
      case Core.ERROR_CATEGORY_DOWNLOAD_CONFIGURATION:
      case Core.ERROR_CATEGORY_DOWNLOAD_CRITICAL_ASSET:
      case Core.ERROR_CATEGORY_DOWNLOAD_EXTERNAL_VARIABLES:
      case Core.ERROR_CATEGORY_DOWNLOAD_LOCALIZATION:
      case Core.ERROR_CATEGORY_FURNIDATA_DOWNLOAD:
      case Core.ERROR_CATEGORY_PRODUCT_DATA:
        if (errorEvent.critical && !this.isExcludeFromCrashing(errorEvent.category)) {
          this.disconnected(
            DisconnectReasonEvent.MAINTENANCE_BREAK,
            this._localization?.getLocalization("disconnected.reason.maintenance") ?? "",
          );
        }
        break;
      default:
        this.handleNonMaintenanceCoreError(errorEvent);
        break;
    }
  }
  handleNonMaintenanceCoreError(errorEvent) {
    // patch 060-quiet-asset-failures
    if (!errorEvent.critical) return;
    // end patch 060-quiet-asset-failures
    if (
      !(
        this.isExcludeFromWarnings(errorEvent.category) ||
        (!errorEvent.critical && !this.getBoolean(HabboProperty.SHOW_ERROR_WARNING_INCLUDE_NONCRITICAL))
      ) &&
      this.getBoolean(HabboProperty.SHOW_ERROR_WARNING)
    ) {
      this._errorPopupCtrl?.onError(errorEvent, this.getBoolean(HabboProperty.SHOW_ERROR_STACKTRACE));
    }
    if (errorEvent.critical && !this.isExcludeFromCrashing(errorEvent.category) && this.getBoolean(HabboProperty.CRASH_ON_CRIT_ERROR)) {
      this.disconnected(
        DisconnectReasonEvent.UNKNOWN_REASON,
        DisconnectReasonEvent.resolveDisconnectedReasonLocalizationKey(DisconnectReasonEvent.UNKNOWN_REASON),
      );
    }
  }
  isExcludeFromWarnings(e) {
    return this.isExcludedFromListProperty(e, HabboProperty.EXCLUDE_WARNINGS_FOR_CATEGORIES);
  }
  isExcludeFromCrashing(e) {
    return this.isExcludedFromListProperty(e, HabboProperty.EXCLUDE_CRASHING_FOR_CATEGORIES);
  }
  isExcludedFromListProperty(e, t) {
    let property = this.getProperty(t);
    return property !== "" && property.split(",").includes(e.toString());
  }
  updateEnvironmentVariables(e) {
    if (!true) return;
    let t = [
      HabboProperty.CONNECTION_INFO_HOST,
      HabboProperty.CONNECTION_INFO_PORT,
      HabboProperty.URL_PREFIX,
      HabboProperty.SITE_URL,
      HabboProperty.DYNAMIC_DOWNLOAD_URL,
      HabboProperty.DYNAMIC_DOWNLOAD_TEMPLATE,
      HabboProperty.FLASH_DYNAMIC_AVATAR_DOWNLOAD_CONFIGURATION,
      HabboProperty.FLASH_DYNAMIC_AVATAR_DOWNLOAD_URL,
      HabboProperty.POCKET_API,
      HabboProperty.WEB_API,
      HabboProperty.FACEBOOK_APPLICATION_ID,
      HabboProperty.WEB_TERMS_OF_SERVICE_LINK,
    ];
    for (let r of t) {
      let property = this.getProperty(r);
      let s = `${r}.${e}`;
      if (this.propertyExists(s)) {
        this.setProperty(r, this.getProperty(s));
      } else {
        this.setProperty(r, property);
      }
    }
  }
  onHotelViewError(event) {
    this.disconnected(
      DisconnectReasonEvent.MAINTENANCE_BREAK,
      this._localization?.getLocalization("disconnected.reason.maintenance") ?? "",
    );
  }
  onCoreRunning(event) {
    Core.instance?.events?.removeEventListener?.(
      Component.COMPONENT_EVENT_RUNNING,
      this.getBoundCallback("onCoreRunning"),
    );
    !(!this.debugAutoHotelLoginEnabled || this._debugAutoHotelLoginStarted || this._loginView == null) &&
      ((this._debugAutoHotelLoginStarted = true), this._loginView.submitLogin());
  }
  getBoundCallback(e) {
    let t = this;
    t._boundCallbacks ??= new globalThis.Map();
    let r = t._boundCallbacks.get(e);
    if (r == null) {
      r = this[e].bind(this);
      t._boundCallbacks.set(e, r);
    }
    return r;
  }
};
