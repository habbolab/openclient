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
  getEnvironmentName(t) {
    let r = `connection.info.name.${t}`;
    return this._configurationComponent?.propertyExists(r) ? this._configurationComponent.getProperty(r) : t;
  }
  getAvailableEnvironments() {
    let property = this._configurationComponent?.getProperty("live.environment.list") ?? "";
    let r = property !== "" ? property.split("/") : [];
    let property2 = this._configurationComponent?.getProperty("dev.environment.list") ?? "";
    if (property2 !== "") {
      r = r.concat(property2.split("/"));
    }
    return r;
  }
  createListItem(t) {
    let content = findEnvironmentXmlAsset(this._assetProvider, t)?.content;
    return content == null ? null : (this._windowManager?.buildFromXML(content) ?? null);
  }
  init() {
    this._environmentListItemTemplate = this.createListItem("login_environment_list_item");
    if (this._environmentListItemTemplate == null || this._environmentDropMenu == null) return;
    let availableEnvironments = this.getAvailableEnvironments();
    let r = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT) || "d63";
    let environmentNames = this.getEnvironmentNames(availableEnvironments);
    for (this._selectedEnvironment = r; this._environmentDropMenu.numMenuItems > 0;)
      this._environmentDropMenu.removeMenuItemAt(0);
    for (let s of environmentNames) {
      let o = this._environmentListItemTemplate.clone();
      if (o?.findChildByName("title")) {
        o.findChildByName("title").caption = s;
      }
      if (o != null) {
        this._environmentDropMenu.addMenuItem(o);
      }
    }
    this._environmentDropMenu.selection = Math.max(0, availableEnvironments.indexOf(r));
    this._environmentDropMenu.procedure = this.dropMenuEventHandler;
    this._testedEnvironmentIndex = -1;
    this.testEnvironmentAvailable(false);
  }
  testEnvironmentAvailable(t) {
    if (this._disposed || this._environmentDropMenu == null || this._environmentDropMenu.disposed) return;
    let availableEnvironments = this.getAvailableEnvironments();
    if (this._testedEnvironmentIndex > -1 && this._testedEnvironmentIndex < this._environmentDropMenu.numMenuItems) {
      let childByName = this._environmentDropMenu.getMenuItemAt(this._testedEnvironmentIndex)?.findChildByName("icon");
      if (childByName != null) {
        childByName.assetUri = t ? "help_accept_icon" : "help_decline_icon";
      }
    }
    this._testedEnvironmentIndex++;
    if (this._testedEnvironmentIndex >= availableEnvironments.length) return;
    let a = availableEnvironments[this._testedEnvironmentIndex] ?? "";
    let property = this._configurationComponent?.getProperty(`connection.info.host.${a}`) ?? "";
    let o = (this._configurationComponent?.getProperty(`connection.info.port.${a}`) ?? "").split(",");
    let d = Number.parseInt(String(o[0] ?? "0"), 10) || 0;
    let socket = new Socket();
    let f = false;
    this.closeTestSocket();
    this._testSocket = socket;
    let l = __name(() => {
      socket.removeEventListener?.(FlashEvent.CONNECT, _);
      socket.removeEventListener?.(FlashEvent.COMPLETE, u);
      socket.removeEventListener?.(FlashEvent.CLOSE, p);
      socket.removeEventListener?.(FlashProgressEvent.SOCKET_DATA, m);
      socket.removeEventListener?.(SecurityErrorEvent.SECURITY_ERROR, v);
      socket.removeEventListener?.(IOErrorEvent.IO_ERROR, w);
      if (this._testSocketCleanup === l) {
        this._testSocketCleanup = null;
      }
      if (this._testSocket === socket) {
        this._testSocket = null;
      }
    }, "cleanup");
    let b = __name((I, C) => {
      if (!f) {
        f = true;
        l();
        if (socket.connected) {
          socket.close();
        }
        if (C) {
          this.testEnvironmentAvailable(I);
        }
      }
    }, "finish");
    let _ = __name((I) => {
      b(true, true);
    }, "onAvailable");
    let u = __name((I) => {
      b(false, false);
    }, "onComplete");
    let p = __name((I) => {
      b(false, false);
    }, "onUnavailable");
    let m = __name((I) => {
      b(false, false);
    }, "onUnavailable2");
    let v = __name((I) => {
      b(false, true);
    }, "onUnavailableAnswered");
    let w = __name((I) => {
      b(false, true);
    }, "onUnavailableAnswered2");
    socket.addEventListener(FlashEvent.CONNECT, _);
    socket.addEventListener(FlashEvent.COMPLETE, u);
    socket.addEventListener(FlashEvent.CLOSE, p);
    socket.addEventListener(FlashProgressEvent.SOCKET_DATA, m);
    socket.addEventListener(SecurityErrorEvent.SECURITY_ERROR, v);
    socket.addEventListener(IOErrorEvent.IO_ERROR, w);
    this._testSocketCleanup = l;
    socket.connect(property, d);
  }
  getEnvironmentNames(t) {
    return t.map((r) => this.getEnvironmentName(r));
  }
  dropMenuEventHandler = __name((t, r) => {
    if (t.type !== WindowEvent.WINDOW_EVENT_SELECTED || this._environmentDropMenu == null) return;
    let availableEnvironments = this.getAvailableEnvironments();
    let selection = this._environmentDropMenu.selection;
    let o = availableEnvironments[selection] ?? "";
    this._selectedEnvironment = o;
    this.dispatchEvent(new FlashEvent(LoginEnvironmentsController.ENVIRONMENT_SELECTED_EVENT));
    t.stopPropagation();
    t.stopImmediatePropagation();
  }, "dropMenuEventHandler");
  closeTestSocket() {
    let testSocket = this._testSocket;
    this._testSocketCleanup?.();
    if (testSocket?.connected) {
      testSocket.close();
    }
  }
};
