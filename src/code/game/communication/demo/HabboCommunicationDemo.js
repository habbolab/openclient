var autoReconnectEnabled = false;
var HabboCommunicationDemo = class extends Component {
  static {
    __name(this, "HabboCommunicationDemo");
  }
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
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
    this._errorPopupCtrl ??= new ErrorPopupCtrl(context, 0, assetLibraryCollection);
    this._debugAutoHotelLoginStarted ??= false;
    this._debugAutoHotelAccountSelected ??= false;
    context.events.addEventListener?.("unload", this.getBoundCallback("unloading"));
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
  sendTryLoginDevelopmentOnly(loginName, password, avatarId = 0) {
    let connection = this._communication?.connection ?? null;
    if (connection == null) {
      this._communication?.initConnection(HabboConnectionType.HABBO_MAIN);
      connection = this._communication?.connection ?? null;
    }
    connection?.send(new TryLoginMessageComposer(loginName, password, avatarId));
  }
  sendConnectionParameters(connection) {
    connection.send(new VersionCheckMessageComposer(401, this._flashClientUrl, this._externalVariablesUrl));
    let machineId = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_MACHINE_ID) ?? "";
    let fingerprint = CommunicationUtils.generateFingerprint();
    let versionParts = Capabilities.version.split(" ");
    connection.send(new UniqueIDMessageComposer(machineId, fingerprint, versionParts.join("/")));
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
  alert(title, message, callback) {
    this._windowManager?.alert(title, message, 0, (dialog, event) => {
      dialog.dispose();
      if (callback != null && event.type === WindowEvent.WINDOW_EVENT_OK) {
        callback();
      }
    });
  }
  dispatchLoginStepEvent(step) {
    this.context.events.dispatchEvent?.(new FlashEvent(step));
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
      let characterUniqueId = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_CHARACTER_UNIQUE_ID);
      if (this.userExists(event, characterUniqueId)) {
        let timer = new Timer(500, 1);
        timer.addEventListener(TimerEvent.TIMER_COMPLETE, this.getBoundCallback("onAutoSendLogin"));
        timer.start();
      }
    }
  }
  disconnected(reason, message, callback) {
    this._disconnected = true;
    if (this._loginView == null) {
      let reasonName = message;
      if (reasonName == null || reasonName.length < 6) {
        reasonName =
          this._localization?.getLocalization(DisconnectReasonEvent.resolveDisconnectedReasonLocalizationKey(reason)) ??
          reasonName;
      }
      this._localization?.registerParameter("connection.login.logged_out", "reason", reason.toString());
      this._localization?.registerParameter("connection.login.logged_out", "reasonName", reasonName);
      this.alert(
        DisconnectReasonEvent.resolveDisconnectedReasonLocalizationKey(reason),
        "${connection.login.logged_out}",
        callback,
      );
      return;
    }
    this.onBufferedDisconnected(reason, message);
  }
  handleErrorMessage(errorCode, messageId) {
    switch (errorCode) {
      case 0:
        this.localization.registerParameter("connection.server.error.desc", "errorCode", String(errorCode));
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
        this.localization.registerParameter("connection.server.error.desc", "errorCode", String(errorCode));
        this.alert("${connection.server.error.title}", "${connection.server.error.desc}");
        break;
    }
  }
  handleLoginFailedHotelClosedMessage(event, unused) {
    this._loginView?.showDisconnectedWithText(DisconnectReasonEvent.HOTEL_CLOSED);
  }
  prepareProperties() {
    this._localization?.loadDefaultEmbedLocalizations("en");
    this._loginName = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_LOGIN_NAME) ?? "";
    this._password = CommunicationUtils.restorePassword() ?? "";
    let environment = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT) ?? "";
    let environments = (this.getProperty(HabboProperty.LIVE_ENVIRONMENTS) || "")
      .split("/")
      .filter((environmentName) => environmentName !== "");
    let property = this.getProperty("dev.environment.list");
    if (property !== "") {
      environments = environments.concat(property.split("/").filter((environmentName) => environmentName !== ""));
    }
    if (environment !== "" && !environments.includes(environment)) {
      environment = "";
      CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, null);
    }
    if (environment !== "") {
      this.initEnvironment(environment);
    }
    this._ssoTicket = this.getProperty(HabboProperty.SSO_TOKEN);
    this._autoLogin =
      this._ssoTicket === "" &&
      (CommunicationUtils.readSOLBoolean(CommunicationUtils.SOL_PROPERTY_REMEMBER_LOGIN) ||
        CommunicationUtils.forcedAutoLoginEnabled);
    CommunicationUtils.forcedAutoLoginEnabled = false;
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
    if (ocLogin.later(globalThis.__GAME_SESSION__))
      return ocLogin.wait((ticket) => this.initWithSSO(ticket), this._windowManager, this._localization);
    // end patch 079-ticket-later
    if (this._windowManager != null && !this.isRoomViewerMode) {
      Core._rbf0f706b66f175("Login without an SSO ticket is not supported", Core.ERROR_CATEGORY_COMMMUNICATION_INIT);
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
  initEnvironment(environment) {
    this.setProperty(HabboProperty.ENVIRONMENT_ID, environment);
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, environment);
    this.updateEnvironmentVariables(environment);
    this._communication?.updateHostParameters();
    this._communication?.resetHabboWebApiSession();
    this._localization?.loadDefaultEmbedLocalizations(environment);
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
    let characterId = CommunicationUtils.readSOLInteger(CommunicationUtils.SOL_PROPERTY_CHARACTER_ID);
    this.sendTryLoginDevelopmentOnly(this._loginName, this._password, Number.isNaN(characterId) ? 0 : characterId);
  }
  userExists(accounts, uniqueId) {
    return accounts.some((account) => account.uniqueId === uniqueId);
  }
  onBufferedDisconnected(reason, message) {
    if (reason === DisconnectReasonEvent.INCORRECT_PASSWORD) {
      this._loginView?.showInvalidLoginError(null);
      return;
    }
    let hasCredentials = this._loginName.length > 0 && this._password.length > 0;
    let isFacebookLogin =
      CommunicationUtils.readSOLString(
        CommunicationUtils.SOL_PROPERTY_LOGIN_METHOD,
        CommunicationUtils.LOGIN_METHOD_HABBO,
      ) === CommunicationUtils.LOGIN_METHOD_FACEBOOK;
    if (
      reason !== DisconnectReasonEvent.DISCONNECTED ||
      (!hasCredentials && !isFacebookLogin) ||
      !autoReconnectEnabled
    ) {
      this._loginView?.showDisconnected(reason, message);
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
    if (
      errorEvent.critical &&
      !this.isExcludeFromCrashing(errorEvent.category) &&
      this.getBoolean(HabboProperty.CRASH_ON_CRIT_ERROR)
    ) {
      this.disconnected(
        DisconnectReasonEvent.UNKNOWN_REASON,
        DisconnectReasonEvent.resolveDisconnectedReasonLocalizationKey(DisconnectReasonEvent.UNKNOWN_REASON),
      );
    }
  }
  isExcludeFromWarnings(category) {
    return this.isExcludedFromListProperty(category, HabboProperty.EXCLUDE_WARNINGS_FOR_CATEGORIES);
  }
  isExcludeFromCrashing(category) {
    return this.isExcludedFromListProperty(category, HabboProperty.EXCLUDE_CRASHING_FOR_CATEGORIES);
  }
  isExcludedFromListProperty(category, propertyName) {
    let property = this.getProperty(propertyName);
    return property !== "" && property.split(",").includes(category.toString());
  }
  updateEnvironmentVariables(environment) {
    if (!true) return;
    let propertyKeys = [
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
    for (let propertyKey of propertyKeys) {
      let property = this.getProperty(propertyKey);
      let environmentKey = `${propertyKey}.${environment}`;
      if (this.propertyExists(environmentKey)) {
        this.setProperty(propertyKey, this.getProperty(environmentKey));
      } else {
        this.setProperty(propertyKey, property);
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
  getBoundCallback(methodName) {
    let self = this;
    self._boundCallbacks ??= new globalThis.Map();
    let boundCallback = self._boundCallbacks.get(methodName);
    if (boundCallback == null) {
      boundCallback = this[methodName].bind(this);
      self._boundCallbacks.set(methodName, boundCallback);
    }
    return boundCallback;
  }
};
