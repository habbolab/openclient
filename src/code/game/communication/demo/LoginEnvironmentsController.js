var LoginEnvironmentsController = class LoginEnvironmentsController extends EventDispatcherWrapper {
  constructor(environmentDropMenu, configurationComponent, windowManager, assetProvider) {
    super();
    this._environmentDropMenu = environmentDropMenu;
    this._configurationComponent = configurationComponent;
    this._windowManager = windowManager;
    this._assetProvider = assetProvider;
    this.init();
  }
  static {
    __name(this, "LoginEnvironmentsController");
  }
  static ENVIRONMENT_SELECTED_EVENT = "ENVIRONMENT_SELECTED_EVENT";
  _environmentListItemTemplate = null;
  _testedEnvironmentIndex = -1;
  _selectedEnvironment = "";
  _testSocket = null;
  _testSocketCleanup = null;
  get selectedEnvironment() {
    return this._selectedEnvironment;
  }
  stopEnvironmentTests() {
    this._testedEnvironmentIndex = Number.MAX_SAFE_INTEGER;
    this.closeTestSocket();
  }
  dispose() {
    this.closeTestSocket();
    this._environmentListItemTemplate = null;
    this._environmentDropMenu = null;
    this._configurationComponent = null;
    this._windowManager = null;
    this._assetProvider = null;
    super.dispose();
  }
  getEnvironmentName(environment) {
    let propertyKey = `connection.info.name.${environment}`;
    return this._configurationComponent?.propertyExists(propertyKey)
      ? this._configurationComponent.getProperty(propertyKey)
      : environment;
  }
  getAvailableEnvironments() {
    let property = this._configurationComponent?.getProperty("live.environment.list") ?? "";
    let environments = property !== "" ? property.split("/") : [];
    let devEnvironmentList = this._configurationComponent?.getProperty("dev.environment.list") ?? "";
    if (devEnvironmentList !== "") {
      environments = environments.concat(devEnvironmentList.split("/"));
    }
    return environments;
  }
  createListItem(assetName) {
    let content = findEnvironmentXmlAsset(this._assetProvider, assetName)?.content;
    return content == null ? null : (this._windowManager?.buildFromXML(content) ?? null);
  }
  init() {
    this._environmentListItemTemplate = this.createListItem("login_environment_list_item");
    if (this._environmentListItemTemplate == null || this._environmentDropMenu == null) return;
    let availableEnvironments = this.getAvailableEnvironments();
    let storedEnvironment = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT) || "d63";
    let environmentNames = this.getEnvironmentNames(availableEnvironments);
    for (this._selectedEnvironment = storedEnvironment; this._environmentDropMenu.numMenuItems > 0;)
      this._environmentDropMenu.removeMenuItemAt(0);
    for (let environmentName of environmentNames) {
      let listItem = this._environmentListItemTemplate.clone();
      if (listItem?.findChildByName("title")) {
        listItem.findChildByName("title").caption = environmentName;
      }
      if (listItem != null) {
        this._environmentDropMenu.addMenuItem(listItem);
      }
    }
    this._environmentDropMenu.selection = Math.max(0, availableEnvironments.indexOf(storedEnvironment));
    this._environmentDropMenu.procedure = this.dropMenuEventHandler;
    this._testedEnvironmentIndex = -1;
    this.testEnvironmentAvailable(false);
  }
  testEnvironmentAvailable(available) {
    if (this._disposed || this._environmentDropMenu == null || this._environmentDropMenu.disposed) return;
    let availableEnvironments = this.getAvailableEnvironments();
    if (this._testedEnvironmentIndex > -1 && this._testedEnvironmentIndex < this._environmentDropMenu.numMenuItems) {
      let icon = this._environmentDropMenu.getMenuItemAt(this._testedEnvironmentIndex)?.findChildByName("icon");
      if (icon != null) {
        icon.assetUri = available ? "help_accept_icon" : "help_decline_icon";
      }
    }
    this._testedEnvironmentIndex++;
    if (this._testedEnvironmentIndex >= availableEnvironments.length) return;
    let environment = availableEnvironments[this._testedEnvironmentIndex] ?? "";
    let property = this._configurationComponent?.getProperty(`connection.info.host.${environment}`) ?? "";
    let ports = (this._configurationComponent?.getProperty(`connection.info.port.${environment}`) ?? "").split(",");
    let port = Number.parseInt(String(ports[0] ?? "0"), 10) || 0;
    let socket = new Socket();
    let finished = false;
    this.closeTestSocket();
    this._testSocket = socket;
    let cleanup = __name(() => {
      socket.removeEventListener?.(FlashEvent.CONNECT, onAvailable);
      socket.removeEventListener?.(FlashEvent.COMPLETE, onComplete);
      socket.removeEventListener?.(FlashEvent.CLOSE, onClose);
      socket.removeEventListener?.(FlashProgressEvent.SOCKET_DATA, onSocketData);
      socket.removeEventListener?.(SecurityErrorEvent.SECURITY_ERROR, onSecurityError);
      socket.removeEventListener?.(IOErrorEvent.IO_ERROR, onIoError);
      if (this._testSocketCleanup === cleanup) {
        this._testSocketCleanup = null;
      }
      if (this._testSocket === socket) {
        this._testSocket = null;
      }
    }, "cleanup");
    let finish = __name((available, continueTesting) => {
      if (!finished) {
        finished = true;
        cleanup();
        if (socket.connected) {
          socket.close();
        }
        if (continueTesting) {
          this.testEnvironmentAvailable(available);
        }
      }
    }, "finish");
    let onAvailable = __name((event) => {
      finish(true, true);
    }, "onAvailable");
    let onComplete = __name((event) => {
      finish(false, false);
    }, "onComplete");
    let onClose = __name((event) => {
      finish(false, false);
    }, "onUnavailable");
    let onSocketData = __name((event) => {
      finish(false, false);
    }, "onUnavailable2");
    let onSecurityError = __name((event) => {
      finish(false, true);
    }, "onUnavailableAnswered");
    let onIoError = __name((event) => {
      finish(false, true);
    }, "onUnavailableAnswered2");
    socket.addEventListener(FlashEvent.CONNECT, onAvailable);
    socket.addEventListener(FlashEvent.COMPLETE, onComplete);
    socket.addEventListener(FlashEvent.CLOSE, onClose);
    socket.addEventListener(FlashProgressEvent.SOCKET_DATA, onSocketData);
    socket.addEventListener(SecurityErrorEvent.SECURITY_ERROR, onSecurityError);
    socket.addEventListener(IOErrorEvent.IO_ERROR, onIoError);
    this._testSocketCleanup = cleanup;
    socket.connect(property, port);
  }
  getEnvironmentNames(environments) {
    return environments.map((environment) => this.getEnvironmentName(environment));
  }
  dropMenuEventHandler = __name((event, window) => {
    if (event.type !== WindowEvent.WINDOW_EVENT_SELECTED || this._environmentDropMenu == null) return;
    let availableEnvironments = this.getAvailableEnvironments();
    let selection = this._environmentDropMenu.selection;
    let environment = availableEnvironments[selection] ?? "";
    this._selectedEnvironment = environment;
    this.dispatchEvent(new FlashEvent(LoginEnvironmentsController.ENVIRONMENT_SELECTED_EVENT));
    event.stopPropagation();
    event.stopImmediatePropagation();
  }, "dropMenuEventHandler");
  closeTestSocket() {
    let testSocket = this._testSocket;
    this._testSocketCleanup?.();
    if (testSocket?.connected) {
      testSocket.close();
    }
  }
};
