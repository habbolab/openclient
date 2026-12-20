var HabboAir = class HabboAir extends FlashSprite {
  static {
    __name(this, "HabboAir");
  }
  // patch 040-loader-progress
  static CORE_RATIO = 0;
  // end patch 040-loader-progress
  static INIT_STEPS = 3;
  static PROCESSLOG_ENABLED = false;
  static ERROR_VARIABLE_IS_FATAL = "is_fatal";
  static ERROR_VARIABLE_CLIENT_CRASH_TIME = "crash_time";
  static ERROR_VARIABLE_CONTEXT = "error_ctx";
  static ERROR_VARIABLE_FLASH_VERSION = "flash_version";
  static ERROR_VARIABLE_AVERAGE_UPDATE_INTERVAL = "avg_update";
  static ERROR_VARIABLE_DEBUG = "debug";
  static ERROR_VARIABLE_DESCRIPTION = "error_desc";
  static ERROR_VARIABLE_CATEGORY = "error_cat";
  static ERROR_VARIABLE_DATA = "error_data";
  static REFRESH_PERIOD_IN_MILLIS = 15 * 1e3;
  static SANDBOX_CRASH_URL = "https://sandbox.habbo.com/api/log/crash";
  static S2_ENVIRONMENT_ID = "s2";
  static LOCKED_COMPONENT_LOG_INTERVAL_MS = 2e3;
  static LOCKED_COMPONENT_LOG_WARNING_DELAY_MS = 1e4;
  static ARGUMENT_ENVIRONMENT = "server";
  static ARGUMENT_SSO_TOKEN = "ticket";
  static ARGUMENT_USERNAME = "username";
  static ARGUMENT_PASSWORD = "password";
  static ARGUMENT_WEB_API_SUPPORT = "web_api_support";
  static _crashReportUrl = "https://www.habbo.com/api/log/crash";
  static _crashed = false;
  static _lastCrashReportTime = 0;
  _loadingScreen = null;
  _startTime = 0;
  _loginFlow = null;
  _addedToStage = false;
  _argumentsReady = false;
  _webApiSupport = true;
  _core = null;
  _totalSteps = HabboAir.INIT_STEPS;
  _loadedFiles = 0;
  _completedInitSteps = 0;
  _roomEngineReady = false;
  _coreRunning = false;
  _coreInitializationStarted = false;
  _applicationInfoLogged = false;
  _lockedComponentLogTimer = 0;
  _lockedComponentLogStates = new Map();
  _coreShutDown = false;
  _initializing = false;
  _initialized = false;
  _preparingCore = false;
  _heartBeatTimer = 0;
  _arguments = new Map();
  constructor(e = null) {
    super();
    this._startTime = getTimer();
    if (e != null) {
      this.applyArguments(e);
    } else {
      this._argumentsReady = true;
    }
    if (this.stage != null) {
      this.onAddedToStage();
    } else {
      this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    }
  }
  initialize(e = null) {
    if (e != null) {
      this.applyArguments(e);
    } else {
      if (!this._argumentsReady) {
        this._argumentsReady = true;
      }
    }
    return this.tryInit();
  }
  get core() {
    return this._core;
  }
  dispose() {
    this.shutdownCore();
    if (this._loginFlow != null) {
      this._loginFlow.removeEventListener(LoginFlow.LOGIN_FLOW_FINISHED_EVENT, this.onLoginFlowFinished);
      this._loginFlow.dispose();
      this._loginFlow = null;
    }
    if (this._loadingScreen != null) {
      this.disposeLoadingScreen();
    }
    this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.stage?.removeEventListener(HotelViewEvent.HOTEL_VIEW_READY, this.onHotelViewReady);
    this.stage?.removeEventListener(FlashEvent.REMOVED_FROM_STAGE, this.handleRemovedFromStage);
    this.removeGlobalErrorListeners();
  }
  applyArguments(e) {
    if (e instanceof Map) {
      this._arguments = cloneArgumentMap(e);
      this._argumentsReady = true;
      return;
    }
    this.parseArguments(e);
  }
  parseArguments(e) {
    this._arguments = new Map();
    if (e.length > 0) {
      let r = Math.floor(e.length / 2);
      for (let t = 0; t < r; t++) {
        let i = t * 2;
        let s = i + 1;
        if (s >= e.length) continue;
        let o = String(e[i] ?? "").replace("-", "");
        let d = String(e[s] ?? "");
        if (o === HabboAir.ARGUMENT_ENVIRONMENT) {
          d = d.replace("hh", "");
          d = d.replace("br", "pt");
          d = d.replace("us", "en");
          this._arguments.set(HabboProperty.ENVIRONMENT_ID, d);
          CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, d);
          continue;
        }
        if (o === HabboAir.ARGUMENT_SSO_TOKEN) {
          this._arguments.set(HabboProperty.SSO_TOKEN, d);
          continue;
        }
        if (o === HabboAir.ARGUMENT_USERNAME && d !== "") {
          CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_LOGIN_NAME, d);
          continue;
        }
        if (o === HabboAir.ARGUMENT_PASSWORD && d !== "") {
          CommunicationUtils.writeSOLProperty(HabboAir.ARGUMENT_PASSWORD, d);
          continue;
        }
        if (o === HabboAir.ARGUMENT_WEB_API_SUPPORT) {
          this._webApiSupport = d !== "false";
          continue;
        }
        this._arguments.set(o, d);
      }
    }
    this._argumentsReady = true;
  }
  onAddedToStage = __name(() => {
    this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.stage?.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.handleRemovedFromStage);
    this.stage?.addEventListener(HotelViewEvent.HOTEL_VIEW_READY, this.onHotelViewReady);
    this._addedToStage = true;
    this.tryInit();
  }, "onAddedToStage");
  handleRemovedFromStage = __name(() => {
    this.shutdownCore();
  }, "handleRemovedFromStage");
  // patch 040-loader-progress
  onHotelViewReady = __name(() => {}, "onHotelViewReady");
  // end patch 040-loader-progress
  async tryInit() {
    if (!(
      !this._addedToStage ||
      !this._argumentsReady ||
      this._initializing ||
      this._initialized ||
      this.stage == null
    )) {
      this._initializing = true;
      try {
        let e = readStringArgument(this._arguments, "client.fatal.error.url");
        if (e !== "") HabboAir._crashReportUrl = e;
        else {
          let r = readStringArgument(this._arguments, "url.prefix");
          if (r !== "") {
            HabboAir._crashReportUrl = `${r}/flash_client_error`;
          }
        }
        if (this.isSandboxConnection()) {
          HabboAir._crashReportUrl = HabboAir.SANDBOX_CRASH_URL;
        }
        HabboAir.PROCESSLOG_ENABLED = readStringArgument(this._arguments, "processlog.enabled") === "1";
        HabboAir.trackLoginStep(ClientEnum.CLIENT_START);
        this.resolveEnvironmentArgument();
        this.setupStage();
        this.addGlobalErrorListeners();
        await preloadShellAssets();
        this.createLoginFlowOrLoadingScreen();
        this.startCoreInitializationIfPossible();
        MouseWheelEnabler.init(this.stage);
        this._initialized = true;
      } finally {
        this._initializing = false;
      }
    }
  }
  resolveEnvironmentArgument() {
    if (this._webApiSupport) return;
    let e = readStringArgument(this._arguments, HabboProperty.ENVIRONMENT_ID);
    if (e === "") {
      e = normalizeEnvironmentId(CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT) ?? "");
    }
    if (e === "") {
      e = "en";
    }
    this._arguments.set(HabboProperty.ENVIRONMENT_ID, e);
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, e);
  }
  setupStage() {
    if (this.stage != null) {
      this.stage.scaleMode = "noScale";
      this.stage.quality = "low";
      this.stage.align = "topLeft";
    }
  }
  addGlobalErrorListeners() {
    if (typeof window < "u") {
      window.addEventListener("error", this.onUncaughtError);
      window.addEventListener("unhandledrejection", this.onUnhandledRejection);
    }
    getAirDesktopHost()?.applicationBridge?.addEventListener?.("exit", this.onApplicationExiting);
  }
  removeGlobalErrorListeners() {
    if (typeof window < "u") {
      window.removeEventListener("error", this.onUncaughtError);
      window.removeEventListener("unhandledrejection", this.onUnhandledRejection);
    }
    getAirDesktopHost()?.applicationBridge?.removeEventListener?.("exit", this.onApplicationExiting);
  }
  isSandboxConnection() {
    let e = readStringArgument(this._arguments, HabboProperty.ENVIRONMENT_ID);
    return e !== "" && e.toLowerCase() === HabboAir.S2_ENVIRONMENT_ID;
  }
  createLoginFlowOrLoadingScreen() {
    if (!this.ssoTokenAvailable && this._webApiSupport) {
      this._loginFlow = new LoginFlow(cloneArgumentMap(this._arguments));
      this._loginFlow.addEventListener(LoginFlow.LOGIN_FLOW_FINISHED_EVENT, this.onLoginFlowFinished);
      this.addChild(this._loginFlow);
      this._loginFlow.init();
      this.updateLoadingBarProgress();
      return;
    }
    this.createLoadingScreen();
  }
  onLoginFlowFinished = __name(() => {
    if (this._loginFlow != null) {
      this._arguments.set(HabboProperty.SSO_TOKEN, this._loginFlow.ssoToken);
      this._arguments.set(
        HabboProperty.ENVIRONMENT_ID,
        CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT),
      );
      this._loginFlow.removeEventListener(LoginFlow.LOGIN_FLOW_FINISHED_EVENT, this.onLoginFlowFinished);
      this._loginFlow.dispose();
      this._loginFlow = null;
      this._loadingScreen = null;
      this.createLoadingScreen();
      this.startCoreInitializationIfPossible();
    }
  }, "onLoginFlowFinished");
  createLoadingScreen() {
    this.disposeLoadingScreen();
    this._loadingScreen = new HabboLoadingScreen(
      this.stage?.stageWidth ?? this.width,
      this.stage?.stageHeight ?? this.height,
      cloneArgumentMap(this._arguments),
    );
    this.updateLoadingBarProgress();
    this.addChild(this._loadingScreen);
    // patch 079-ticket-later
    ocLogin.screen(this._loadingScreen);
    // end patch 079-ticket-later
  }
  updateLoadingBarProgress() {
    this._loadingScreen?.updateLoadingBar(HabboAir.CORE_RATIO);
  }
  async startCoreInitializationIfPossible() {
    if (!(this._coreInitializationStarted || this._loadingScreen == null || this._preparingCore)) {
      this._coreInitializationStarted = true;
      HabboAir.trackLoginStep(ClientEnum.CLIENT_SWF_LOADED);
      this.logApplicationInfo();
      await waitForNextFrame();
      await this.prepareCore();
    }
  }
  logApplicationInfo() {
    if (this._applicationInfoLogged) return;
    this._applicationInfoLogged = true;
    let airApplicationVersion = getAirApplicationVersion();
    airApplicationVersion != null;
  }
  async prepareCore() {
    if (!(this._preparingCore || this.stage == null)) {
      this._preparingCore = true;
      try {
        let habboCoreErrorReporter = new HabboCoreErrorReporter();
        let r = Core.instantiate(
          this.stage,
          Capabilities.isDebugger ? Core.CORE_SETUP_DEBUG : Core.CORE_SETUP_FRAME_UPDATE_COMPLEX,
          habboCoreErrorReporter,
          cloneArgumentMap(this._arguments),
        );
        if (r == null) throw new Error("Core.instantiate returned null.");
        this._core = r;
        let coreEventDispatcher = this.getCoreEventDispatcher();
        coreEventDispatcher?.addEventListener?.(Component.COMPONENT_EVENT_ERROR, this.onCoreError);
        coreEventDispatcher?.addEventListener?.(Component.COMPONENT_EVENT_REBOOT, this.onCoreReboot);
        let airDesktopHost = getAirDesktopHost();
        CoreComponentContext.fileProxy = new FileProxy(airDesktopHost?.fileProxy);
        PlatformData.nativeApplicationProxy?.dispose();
        PlatformData.nativeApplicationProxy = new NativeApplicationProxy(airDesktopHost?.applicationBridge);
        this._totalSteps = componentStepCount + HabboAir.INIT_STEPS;
        this._loadedFiles = 0;
        this._completedInitSteps = 0;
        await installComponents(r, this.onComponentInstallProgress);
        this.addInitializationProgressListeners();
        this.startLockedComponentLogging();
        this.initializeCore();
      } catch (error) {
        let r = error instanceof Error ? error : new Error(String(error));
        HabboAir.trackLoginStep(ClientEnum.CORE_ERROR);
        HabboAir.reportCrash(`Failed to prepare the core: ${r.message}`, Core.ERROR_CATEGORY_INITIALIZE_CORE, true, r);
        this.showLoadingError(`Failed to prepare the core: ${r.message}`, Core.ERROR_CATEGORY_INITIALIZE_CORE);
        Core.dispose();
        this._core = null;
      } finally {
        this._preparingCore = false;
      }
    }
  }
  onComponentInstallProgress = __name((loadedFiles, r, t) => {
    this._loadedFiles = loadedFiles;
    // patch 040-loader-progress
    this._totalSteps = r + HabboAir.INIT_STEPS;
    // end patch 040-loader-progress
    this.updateProgressBar();
  }, "onComponentInstallProgress");
  updateProgressBar() {
    if (this._loadingScreen == null) return;
    let e =
      HabboAir.CORE_RATIO +
      ((this._completedInitSteps + this._loadedFiles) / Math.max(1, this._totalSteps)) * (1 - HabboAir.CORE_RATIO);
    this._loadingScreen.updateLoadingBar(Math.min(1, e));
  }
  initializeCore() {
    HabboAir.trackLoginStep(ClientEnum.CORE_INIT);
    try {
      this._core?.initialize();
      if (ExternalInterface.available) {
        ExternalInterface.addCallback("unloading", this.unloading.bind(this));
      }
    } catch (error) {
      let r = error instanceof Error ? error : new Error(String(error));
      HabboAir.trackLoginStep(ClientEnum.CORE_ERROR);
      this.showLoadingError(`Failed to initialize the core: ${r.message}`, Core.ERROR_CATEGORY_INITIALIZE_CORE);
      Core.crash(`Failed to initialize the core: ${r.message}`, Core.ERROR_CATEGORY_INITIALIZE_CORE, r);
    }
  }
  showLoadingError(e, r = -1) {
    this.stopLockedComponentLogging();
    this._coreInitializationStarted = false;
    console.error(`[HabboAir] Loading error (category ${r}): ${e}`);
    if (this._loadingScreen != null && !this._loadingScreen.disposed) {
      this._loadingScreen.showError(this.formatLoadingErrorMessage(e, r));
    }
  }
  formatLoadingErrorMessage(e, r) {
    let t = e.replace(/\s+/g, " ").trim();
    let i = t.toLowerCase();
    let s = `Client startup failed.
Please restart the client.`;
    if (
      r === Core.ERROR_CATEGORY_DOWNLOAD_LOCALIZATION ||
      r === Core.ERROR_CATEGORY_PRODUCT_DATA ||
      i.includes("gamedata") ||
      i.includes("product data") ||
      i.includes("localization")
    ) {
      // patch 068-gamedata-source
      s = `The gamedata could not be downloaded.
Check the gamedata address under Settings on the start page.`;
      // end patch 068-gamedata-source
    } else {
      if (
        r === Core.ERROR_CATEGORY_DOWNLOAD_LIBRARY ||
        r === Core.ERROR_CATEGORY_COMPONENT_RESOURCE_LOAD_ERROR ||
        i.includes("download")
      ) {
        s = `Failed to download required client libraries.
Please check your connection and restart the client.`;
      }
    }
    if (t !== "") {
      let o = t.length > 220 ? `${t.slice(0, 220)}...` : t;
      s += `

Details: ${o}`;
    }
    return s;
  }
  getCoreEventDispatcher() {
    return this._core?.events ?? null;
  }
  unloading() {
    try {
      if (this._core != null && !this._core.disposed) {
        ErrorReportStorage.addDebugData("Unload", "Client unloading started");
        this.getCoreEventDispatcher()?.dispatchEvent?.(new FlashEvent("unload"));
      }
    } catch (error) {
      let r = error instanceof Error ? error : new Error(String(error));
    }
  }
  onCoreError = __name((e) => {
    let r = e;
    let message = r.message ?? "Unknown core error";
    let category = r.category ?? -1;
    let s = r.critical === true;
    console.error(`[HabboAir] Core error type=${e.type} critical=${s} category=${category} message=${message}`);
    if (s && this._loadingScreen != null && !this._loadingScreen.disposed) {
      this.showLoadingError(message, category);
    }
    if (s) {
      HabboAir.reportCrash(message, category, true, r.error ?? null);
    }
  }, "onCoreError");
  onApplicationExiting = __name(() => {
    this.shutdownCore();
  }, "onApplicationExiting");
  shutdownCore() {
    if (this._coreShutDown) return;
    this._coreShutDown = true;
    this.stopLockedComponentLogging();
    this.stopSendingHeartBeat();
    this.unloading();
    this.removeGlobalErrorListeners();
    this.stage?.removeEventListener(HotelViewEvent.HOTEL_VIEW_READY, this.onHotelViewReady);
    let coreEventDispatcher = this.getCoreEventDispatcher();
    coreEventDispatcher?.removeEventListener?.(Component.COMPONENT_EVENT_ERROR, this.onCoreError);
    coreEventDispatcher?.removeEventListener?.(Component.COMPONENT_EVENT_REBOOT, this.onCoreReboot);
    coreEventDispatcher?.removeEventListener?.(Component.COMPONENT_EVENT_RUNNING, this.onCoreRunning);
    PlatformData.nativeApplicationProxy?.dispose();
    PlatformData.nativeApplicationProxy = null;
    Core.dispose();
    this._core = null;
  }
  onCoreReboot = __name(() => {
    try {
      this.shutdownCore();
    } catch (error) {
      throw error;
    }
    getAirDesktopHost()?.applicationBridge?.exit?.(1);
  }, "onCoreReboot");
  simpleQueueInterface(e, callback) {
    let t = this._core?.queueInterface(e, callback);
    if (t != null) {
      callback(e, t);
    }
  }
  addInitializationProgressListeners() {
    this.simpleQueueInterface(new IIDHabboLocalizationManager(), (e, r) => {
      r.events.addEventListener?.(FlashEvent.COMPLETE, this.onLocalizationComplete);
    });
    this.simpleQueueInterface(new IIDHabboConfigurationManager(), this.onConfigurationComplete);
    this.simpleQueueInterface(new IIDRoomEngine(), (e, r) => {
      let t = r;
      t.events.addEventListener?.(RoomEngineEvent.ROOM_ENGINE_INITIALIZED, this.onRoomEngineReady);
      if (t.isInitialized === true) {
        this.onRoomEngineReady();
      }
    });
    this.getCoreEventDispatcher()?.addEventListener?.(Component.COMPONENT_EVENT_RUNNING, this.onCoreRunning);
  }
  startLockedComponentLogging() {
    if (!(this._lockedComponentLogTimer !== 0 || !(this._core instanceof CoreComponentContext))) {
      this._lockedComponentLogTimer = setInterval(this.logLockedComponents, HabboAir.LOCKED_COMPONENT_LOG_INTERVAL_MS);
      this.logLockedComponents();
    }
  }
  stopLockedComponentLogging() {
    if (this._lockedComponentLogTimer !== 0) {
      clearInterval(this._lockedComponentLogTimer);
      this._lockedComponentLogTimer = 0;
    }
    this._lockedComponentLogStates.clear();
  }
  logLockedComponents = __name(() => {
    if (!(this._core instanceof CoreComponentContext)) {
      this.stopLockedComponentLogging();
      return;
    }
    let lockedComponents = this._core.getLockedComponents();
    if (lockedComponents.length === 0) {
      this.stopLockedComponentLogging();
      return;
    }
    let timer = getTimer();
    let t = new Set();
    for (let i of lockedComponents) {
      let qualifiedClassName = getQualifiedClassName(i);
      let o =
        i.requiredDependencyIdentifiers.length > 0
          ? i.requiredDependencyIdentifiers.join(", ")
          : "dependencies to finish";
      let d = this._lockedComponentLogStates.get(qualifiedClassName);
      if (d == null) {
        this._lockedComponentLogStates.set(qualifiedClassName, {
          firstLockedTime: timer,
          lastWarningTime: 0,
          description: o,
        });
      } else {
        if (d.description !== o) {
          d.description = o;
          d.lastWarningTime = 0;
        }
      }
      t.add(qualifiedClassName);
      let c = this._lockedComponentLogStates.get(qualifiedClassName);
      if (
        timer - c.firstLockedTime >= HabboAir.LOCKED_COMPONENT_LOG_WARNING_DELAY_MS &&
        timer - c.lastWarningTime >= HabboAir.LOCKED_COMPONENT_LOG_WARNING_DELAY_MS
      ) {
        c.lastWarningTime = timer;
      }
    }
    for (let i of Array.from(this._lockedComponentLogStates.keys()))
      if (!t.has(i)) {
        this._lockedComponentLogStates.delete(i);
      }
  }, "logLockedComponents");
  onLocalizationComplete = __name(() => {
    HabboAir.trackLoginStep(ClientEnum.LOCALIZATION_LOADED);
    this._completedInitSteps++;
    this.updateProgressBar();
  }, "onLocalizationComplete");
  onConfigurationComplete = __name((e, r) => {
    HabboAir.trackLoginStep(ClientEnum.CONFIG_LOADED);
    this._completedInitSteps++;
    this.updateProgressBar();
  }, "onConfigurationComplete");
  onRoomEngineReady = __name(() => {
    this._roomEngineReady = true;
    HabboAir.trackLoginStep(ClientEnum.ROOM_ENGINE_READY);
    if ((this._core?.getInteger("spaweb", 0) ?? 0) === 1) {
      HabboWebTools.isSpaWeb = true;
      this.startSendingHeartBeat();
    }
    this.disposeLoadingScreenWhenReady();
  }, "onRoomEngineReady");
  startSendingHeartBeat() {
    if (this._heartBeatTimer === 0) {
      this.sendHeartBeat();
      this._heartBeatTimer = setInterval(this.sendHeartBeat, 1e4);
    }
  }
  stopSendingHeartBeat() {
    if (this._heartBeatTimer !== 0) {
      clearInterval(this._heartBeatTimer);
      this._heartBeatTimer = 0;
    }
  }
  sendHeartBeat = __name(() => {
    HabboWebTools.sendHeartBeat();
  }, "sendHeartBeat");
  onCoreRunning = __name(() => {
    this._coreRunning = true;
    HabboAir.trackLoginStep(ClientEnum.CORE_RUNNING);
    this._completedInitSteps++;
    this.updateProgressBar();
    this.disposeLoadingScreenWhenReady();
  }, "onCoreRunning");
  disposeLoadingScreenWhenReady() {
    if (this.startsWithoutLogin && this._coreRunning) {
      this.disposeLoadingScreen();
      return;
    }
    if (this._roomEngineReady && this._coreRunning) {
      this.disposeLoadingScreen();
    }
  }
  disposeLoadingScreen() {
    this.stopLockedComponentLogging();
    if (this._loadingScreen == null) return;
    let loadingScreen = this._loadingScreen;
    this._loadingScreen.dispose();
    if (loadingScreen.parent != null) {
      loadingScreen.parent.removeChild(loadingScreen);
    }
    this._loadingScreen = null;
    this.getCoreEventDispatcher()?.removeEventListener?.(Component.COMPONENT_EVENT_RUNNING, this.onCoreRunning);
  }
  get ssoTokenAvailable() {
    return readStringArgument(this._arguments, HabboProperty.SSO_TOKEN).length > 0;
  }
  get startsWithoutLogin() {
    return !this._webApiSupport && !this.ssoTokenAvailable;
  }
  onUncaughtError = __name((e) => {
    let message = e.message || "Uncaught client error";
    HabboAir.reportCrash(
      `${message} runtime: ${(getTimer() - this._startTime) / 1e3}s`,
      Core.ERROR_UNCAUGHT_ERROR,
      true,
      e.error instanceof Error ? e.error : null,
    );
  }, "onUncaughtError");
  onUnhandledRejection = __name((e) => {
    let r = e.reason instanceof Error ? e.reason : new Error(String(e.reason));
    HabboAir.reportCrash(`Unhandled promise rejection: ${r.message}`, Core.ERROR_UNCAUGHT_ERROR, true, r);
  }, "onUnhandledRejection");
  static trackLoginStep(e, r = null) {
    if (HabboAir.PROCESSLOG_ENABLED)
      try {
        if (!ExternalInterface.available) return;
        if (r != null) {
          ExternalInterface.call("FlashExternalInterface.logLoginStep", e, r);
        } else {
          ExternalInterface.call("FlashExternalInterface.logLoginStep", e);
        }
      } catch {}
  }
  static reportCrash(e, r, t, error = null, s = null) {
    let stack = error?.stack ?? "";
    this.reportCrashStack(e, r, t, stack, s);
  }
  static reportCrashStack(e, r, t, i, s = null) {
    let o = Date.now();
    if (HabboAir._lastCrashReportTime !== 0 && HabboAir._lastCrashReportTime + HabboAir.REFRESH_PERIOD_IN_MILLIS > o)
      return;
    HabboAir._lastCrashReportTime = o;
    let d = {};
    d[HabboAir.ERROR_VARIABLE_CLIENT_CRASH_TIME] = String(o);
    d[HabboAir.ERROR_VARIABLE_IS_FATAL] = String(t);
    d[HabboAir.ERROR_VARIABLE_CONTEXT] = "";
    d[HabboAir.ERROR_VARIABLE_FLASH_VERSION] = Capabilities.version;
    d[HabboAir.ERROR_VARIABLE_AVERAGE_UPDATE_INTERVAL] = "0";
    d[HabboAir.ERROR_VARIABLE_DESCRIPTION] = e;
    d[HabboAir.ERROR_VARIABLE_CATEGORY] = String(r);
    if (i !== "") {
      d[HabboAir.ERROR_VARIABLE_DATA] = i;
    }
    d[HabboAir.ERROR_VARIABLE_DEBUG] = `Memory usage: ${Math.round(System.totalMemory / (1024 * 1024))} MB`;
    for (let c of ErrorReportStorage.getParameterNames()) d[c] = ErrorReportStorage.getParameter(c);
    d[HabboAir.ERROR_VARIABLE_DEBUG] = ErrorReportStorage.getDebugData();
    if (t && !HabboAir._crashed) {
      HabboAir._crashed = true;
    }
    postJson(HabboAir._crashReportUrl, d);
  }
};
var HabboCoreErrorReporter = class {
  static {
    __name(this, "HabboCoreErrorReporter");
  }
  _errorLogger = null;
  logError(e, r, t = -1, i = null) {
    HabboAir.reportCrash(e, t, r, i, this._errorLogger);
  }
  set errorLogger(errorLogger) {
    this._errorLogger = errorLogger;
  }
  get errorLogger() {
    return this._errorLogger;
  }
};
