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
  constructor(launchArguments = null) {
    super();
    this._startTime = getTimer();
    if (launchArguments != null) {
      this.applyArguments(launchArguments);
    } else {
      this._argumentsReady = true;
    }
    if (this.stage != null) {
      this.onAddedToStage();
    } else {
      this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    }
  }
  initialize(launchArguments = null) {
    if (launchArguments != null) {
      this.applyArguments(launchArguments);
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
  applyArguments(launchArguments) {
    if (launchArguments instanceof Map) {
      this._arguments = cloneArgumentMap(launchArguments);
      this._argumentsReady = true;
      return;
    }
    this.parseArguments(launchArguments);
  }
  parseArguments(argumentList) {
    this._arguments = new Map();
    if (argumentList.length > 0) {
      let pairCount = Math.floor(argumentList.length / 2);
      for (let i = 0; i < pairCount; i++) {
        let keyIndex = i * 2;
        let valueIndex = keyIndex + 1;
        if (valueIndex >= argumentList.length) continue;
        let key = String(argumentList[keyIndex] ?? "").replace("-", "");
        let value = String(argumentList[valueIndex] ?? "");
        if (key === HabboAir.ARGUMENT_ENVIRONMENT) {
          value = value.replace("hh", "");
          value = value.replace("br", "pt");
          value = value.replace("us", "en");
          this._arguments.set(HabboProperty.ENVIRONMENT_ID, value);
          CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, value);
          continue;
        }
        if (key === HabboAir.ARGUMENT_SSO_TOKEN) {
          this._arguments.set(HabboProperty.SSO_TOKEN, value);
          continue;
        }
        if (key === HabboAir.ARGUMENT_USERNAME && value !== "") {
          CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_LOGIN_NAME, value);
          continue;
        }
        if (key === HabboAir.ARGUMENT_PASSWORD && value !== "") {
          CommunicationUtils.writeSOLProperty(HabboAir.ARGUMENT_PASSWORD, value);
          continue;
        }
        if (key === HabboAir.ARGUMENT_WEB_API_SUPPORT) {
          this._webApiSupport = value !== "false";
          continue;
        }
        this._arguments.set(key, value);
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
        let crashUrl = readStringArgument(this._arguments, "client.fatal.error.url");
        if (crashUrl !== "") HabboAir._crashReportUrl = crashUrl;
        else {
          let urlPrefix = readStringArgument(this._arguments, "url.prefix");
          if (urlPrefix !== "") {
            HabboAir._crashReportUrl = `${urlPrefix}/flash_client_error`;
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
    let environmentId = readStringArgument(this._arguments, HabboProperty.ENVIRONMENT_ID);
    if (environmentId === "") {
      environmentId = normalizeEnvironmentId(
        CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT) ?? "",
      );
    }
    if (environmentId === "") {
      environmentId = "en";
    }
    this._arguments.set(HabboProperty.ENVIRONMENT_ID, environmentId);
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, environmentId);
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
    let environmentId = readStringArgument(this._arguments, HabboProperty.ENVIRONMENT_ID);
    return environmentId !== "" && environmentId.toLowerCase() === HabboAir.S2_ENVIRONMENT_ID;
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
        let core = Core.instantiate(
          this.stage,
          Capabilities.isDebugger ? Core.CORE_SETUP_DEBUG : Core.CORE_SETUP_FRAME_UPDATE_COMPLEX,
          habboCoreErrorReporter,
          cloneArgumentMap(this._arguments),
        );
        if (core == null) throw new Error("Core.instantiate returned null.");
        this._core = core;
        let coreEventDispatcher = this.getCoreEventDispatcher();
        coreEventDispatcher?.addEventListener?.(Component.COMPONENT_EVENT_ERROR, this.onCoreError);
        coreEventDispatcher?.addEventListener?.(Component.COMPONENT_EVENT_REBOOT, this.onCoreReboot);
        coreEventDispatcher?.addEventListener?.(
          AvatarSessionSwitchEvent.AVATAR_SESSION_SWITCH,
          this.onAvatarSessionSwitch,
        );
        let airDesktopHost = getAirDesktopHost();
        CoreComponentContext.fileProxy = new FileProxy(airDesktopHost?.fileProxy);
        PlatformData.nativeApplicationProxy?.dispose();
        PlatformData.nativeApplicationProxy = new NativeApplicationProxy(airDesktopHost?.applicationBridge);
        this._totalSteps = componentStepCount + HabboAir.INIT_STEPS;
        this._loadedFiles = 0;
        this._completedInitSteps = 0;
        await installComponents(core, this.onComponentInstallProgress);
        this.addInitializationProgressListeners();
        this.startLockedComponentLogging();
        this.initializeCore();
      } catch (error) {
        let coreError = error instanceof Error ? error : new Error(String(error));
        HabboAir.trackLoginStep(ClientEnum.CORE_ERROR);
        HabboAir.reportCrash(
          `Failed to prepare the core: ${coreError.message}`,
          Core.ERROR_CATEGORY_INITIALIZE_CORE,
          true,
          coreError,
        );
        this.showLoadingError(`Failed to prepare the core: ${coreError.message}`, Core.ERROR_CATEGORY_INITIALIZE_CORE);
        Core.dispose();
        this._core = null;
      } finally {
        this._preparingCore = false;
      }
    }
  }
  onComponentInstallProgress = __name((loadedFiles, totalSteps, componentName) => {
    this._loadedFiles = loadedFiles;
    // patch 040-loader-progress
    this._totalSteps = totalSteps + HabboAir.INIT_STEPS;
    // end patch 040-loader-progress
    this.updateProgressBar();
  }, "onComponentInstallProgress");
  updateProgressBar() {
    if (this._loadingScreen == null) return;
    let progress =
      HabboAir.CORE_RATIO +
      ((this._completedInitSteps + this._loadedFiles) / Math.max(1, this._totalSteps)) * (1 - HabboAir.CORE_RATIO);
    this._loadingScreen.updateLoadingBar(Math.min(1, progress));
  }
  initializeCore() {
    HabboAir.trackLoginStep(ClientEnum.CORE_INIT);
    try {
      this._core?.initialize();
      if (ExternalInterface.available) {
        ExternalInterface.addCallback("unloading", this.unloading.bind(this));
      }
    } catch (error) {
      let initializationError = error instanceof Error ? error : new Error(String(error));
      HabboAir.trackLoginStep(ClientEnum.CORE_ERROR);
      this.showLoadingError(
        `Failed to initialize the core: ${initializationError.message}`,
        Core.ERROR_CATEGORY_INITIALIZE_CORE,
      );
      Core.crash(
        `Failed to initialize the core: ${initializationError.message}`,
        Core.ERROR_CATEGORY_INITIALIZE_CORE,
        initializationError,
      );
    }
  }
  showLoadingError(message, category = -1) {
    this.stopLockedComponentLogging();
    this._coreInitializationStarted = false;
    console.error(`[HabboAir] Loading error (category ${category}): ${message}`);
    if (this._loadingScreen != null && !this._loadingScreen.disposed) {
      this._loadingScreen.showError(this.formatLoadingErrorMessage(message, category));
    }
  }
  formatLoadingErrorMessage(message, category) {
    let normalizedMessage = message.replace(/\s+/g, " ").trim();
    let lowerMessage = normalizedMessage.toLowerCase();
    let userMessage = `Client startup failed.
Please restart the client.`;
    if (
      category === Core.ERROR_CATEGORY_DOWNLOAD_LOCALIZATION ||
      category === Core.ERROR_CATEGORY_PRODUCT_DATA ||
      lowerMessage.includes("gamedata") ||
      lowerMessage.includes("product data") ||
      lowerMessage.includes("localization")
    ) {
      // patch 068-gamedata-source
      userMessage = `The gamedata could not be downloaded.
Check the gamedata address under Settings on the start page.`;
      // end patch 068-gamedata-source
    } else {
      if (
        category === Core.ERROR_CATEGORY_DOWNLOAD_LIBRARY ||
        category === Core.ERROR_CATEGORY_COMPONENT_RESOURCE_LOAD_ERROR ||
        lowerMessage.includes("download")
      ) {
        userMessage = `Failed to download required client libraries.
Please check your connection and restart the client.`;
      }
    }
    if (normalizedMessage !== "") {
      let details = normalizedMessage.length > 220 ? `${normalizedMessage.slice(0, 220)}...` : normalizedMessage;
      userMessage += `

Details: ${details}`;
    }
    return userMessage;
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
      let unloadError = error instanceof Error ? error : new Error(String(error));
    }
  }
  onCoreError = __name((event) => {
    let coreError = event;
    let message = coreError.message ?? "Unknown core error";
    let category = coreError.category ?? -1;
    let critical = coreError.critical === true;
    console.error(
      `[HabboAir] Core error type=${event.type} critical=${critical} category=${category} message=${message}`,
    );
    if (critical && this._loadingScreen != null && !this._loadingScreen.disposed) {
      this.showLoadingError(message, category);
    }
    if (critical) {
      HabboAir.reportCrash(message, category, true, coreError.error ?? null);
    }
  }, "onCoreError");
  onApplicationExiting = __name(() => {
    this.shutdownCore();
  }, "onApplicationExiting");
  onAvatarSessionSwitch = __name((event) => {
    if (event instanceof AvatarSessionSwitchEvent && !this._coreShutDown) {
      this.dispatchEvent(new AvatarSessionSwitchEvent(event.ticket));
    }
  }, "onAvatarSessionSwitch");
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
    coreEventDispatcher?.removeEventListener?.(
      AvatarSessionSwitchEvent.AVATAR_SESSION_SWITCH,
      this.onAvatarSessionSwitch,
    );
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
  simpleQueueInterface(identifier, callback) {
    let component = this._core?.queueInterface(identifier, callback);
    if (component != null) {
      callback(identifier, component);
    }
  }
  addInitializationProgressListeners() {
    this.simpleQueueInterface(new IIDHabboLocalizationManager(), (identifier, localizationManager) => {
      localizationManager.events.addEventListener?.(FlashEvent.COMPLETE, this.onLocalizationComplete);
    });
    this.simpleQueueInterface(new IIDHabboConfigurationManager(), this.onConfigurationComplete);
    this.simpleQueueInterface(new IIDRoomEngine(), (identifier, engine) => {
      let roomEngine = engine;
      roomEngine.events.addEventListener?.(RoomEngineEvent.ROOM_ENGINE_INITIALIZED, this.onRoomEngineReady);
      if (roomEngine.isInitialized === true) {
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
    let lockedClassNames = new Set();
    for (let lockedComponent of lockedComponents) {
      let qualifiedClassName = getQualifiedClassName(lockedComponent);
      let description =
        lockedComponent.requiredDependencyIdentifiers.length > 0
          ? lockedComponent.requiredDependencyIdentifiers.join(", ")
          : "dependencies to finish";
      let state = this._lockedComponentLogStates.get(qualifiedClassName);
      if (state == null) {
        this._lockedComponentLogStates.set(qualifiedClassName, {
          firstLockedTime: timer,
          lastWarningTime: 0,
          description,
        });
      } else {
        if (state.description !== description) {
          state.description = description;
          state.lastWarningTime = 0;
        }
      }
      lockedClassNames.add(qualifiedClassName);
      let currentState = this._lockedComponentLogStates.get(qualifiedClassName);
      if (
        timer - currentState.firstLockedTime >= HabboAir.LOCKED_COMPONENT_LOG_WARNING_DELAY_MS &&
        timer - currentState.lastWarningTime >= HabboAir.LOCKED_COMPONENT_LOG_WARNING_DELAY_MS
      ) {
        currentState.lastWarningTime = timer;
      }
    }
    for (let className of Array.from(this._lockedComponentLogStates.keys()))
      if (!lockedClassNames.has(className)) {
        this._lockedComponentLogStates.delete(className);
      }
  }, "logLockedComponents");
  onLocalizationComplete = __name(() => {
    HabboAir.trackLoginStep(ClientEnum.LOCALIZATION_LOADED);
    this._completedInitSteps++;
    this.updateProgressBar();
  }, "onLocalizationComplete");
  onConfigurationComplete = __name((identifier, manager) => {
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
  onUncaughtError = __name((event) => {
    let message = event.message || "Uncaught client error";
    HabboAir.reportCrash(
      `${message} runtime: ${(getTimer() - this._startTime) / 1e3}s`,
      Core.ERROR_UNCAUGHT_ERROR,
      true,
      event.error instanceof Error ? event.error : null,
    );
  }, "onUncaughtError");
  onUnhandledRejection = __name((event) => {
    let rejectionError = event.reason instanceof Error ? event.reason : new Error(String(event.reason));
    HabboAir.reportCrash(
      `Unhandled promise rejection: ${rejectionError.message}`,
      Core.ERROR_UNCAUGHT_ERROR,
      true,
      rejectionError,
    );
  }, "onUnhandledRejection");
  static trackLoginStep(step, detail = null) {
    if (HabboAir.PROCESSLOG_ENABLED)
      try {
        if (!ExternalInterface.available) return;
        if (detail != null) {
          ExternalInterface.call("FlashExternalInterface.logLoginStep", step, detail);
        } else {
          ExternalInterface.call("FlashExternalInterface.logLoginStep", step);
        }
      } catch {}
  }
  static reportCrash(description, category, fatal, error = null, errorLogger = null) {
    let stack = error?.stack ?? "";
    this.reportCrashStack(description, category, fatal, stack, errorLogger);
  }
  static reportCrashStack(description, category, fatal, stack, errorLogger = null) {
    let now = Date.now();
    if (HabboAir._lastCrashReportTime !== 0 && HabboAir._lastCrashReportTime + HabboAir.REFRESH_PERIOD_IN_MILLIS > now)
      return;
    HabboAir._lastCrashReportTime = now;
    let parameters = {};
    parameters[HabboAir.ERROR_VARIABLE_CLIENT_CRASH_TIME] = String(now);
    parameters[HabboAir.ERROR_VARIABLE_IS_FATAL] = String(fatal);
    parameters[HabboAir.ERROR_VARIABLE_CONTEXT] = "";
    parameters[HabboAir.ERROR_VARIABLE_FLASH_VERSION] = Capabilities.version;
    parameters[HabboAir.ERROR_VARIABLE_AVERAGE_UPDATE_INTERVAL] = "0";
    parameters[HabboAir.ERROR_VARIABLE_DESCRIPTION] = description;
    parameters[HabboAir.ERROR_VARIABLE_CATEGORY] = String(category);
    if (stack !== "") {
      parameters[HabboAir.ERROR_VARIABLE_DATA] = stack;
    }
    parameters[HabboAir.ERROR_VARIABLE_DEBUG] = `Memory usage: ${Math.round(System.totalMemory / (1024 * 1024))} MB`;
    for (let name of ErrorReportStorage.getParameterNames()) parameters[name] = ErrorReportStorage.getParameter(name);
    parameters[HabboAir.ERROR_VARIABLE_DEBUG] = ErrorReportStorage.getDebugData();
    if (fatal && !HabboAir._crashed) {
      HabboAir._crashed = true;
    }
    postJson(HabboAir._crashReportUrl, parameters);
  }
};
var HabboCoreErrorReporter = class {
  static {
    __name(this, "HabboCoreErrorReporter");
  }
  _errorLogger = null;
  logError(message, critical, category = -1, error = null) {
    HabboAir.reportCrash(message, category, critical, error, this._errorLogger);
  }
  set errorLogger(errorLogger) {
    this._errorLogger = errorLogger;
  }
  get errorLogger() {
    return this._errorLogger;
  }
};
