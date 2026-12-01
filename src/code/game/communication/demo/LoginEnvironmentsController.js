var LoginEnvironmentsController = class LoginEnvironmentsController extends EventDispatcherWrapper {
  constructor(t, r, a, s) {
    super();
    this._environmentDropMenu = t;
    this._configurationComponent = r;
    this._windowManager = a;
    this._assetProvider = s;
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
    let t = this._configurationComponent?.getProperty("live.environment.list") ?? "";
    let r = t !== "" ? t.split("/") : [];
    let a = this._configurationComponent?.getProperty("dev.environment.list") ?? "";
    if (a !== "") {
      r = r.concat(a.split("/"));
    }
    return r;
  }
  createListItem(t) {
    let a = findEnvironmentXmlAsset(this._assetProvider, t)?.content;
    return a == null ? null : (this._windowManager?.buildFromXML(a) ?? null);
  }
  init() {
    this._environmentListItemTemplate = this.createListItem("login_environment_list_item");
    if (this._environmentListItemTemplate == null || this._environmentDropMenu == null) return;
    let t = this.getAvailableEnvironments();
    let r = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT) || "d63";
    let a = this.getEnvironmentNames(t);
    for (this._selectedEnvironment = r; this._environmentDropMenu.numMenuItems > 0;)
      this._environmentDropMenu.removeMenuItemAt(0);
    for (let s of a) {
      let o = this._environmentListItemTemplate.clone();
      if (o?.findChildByName("title")) {
        o.findChildByName("title").caption = s;
      }
      if (o != null) {
        this._environmentDropMenu.addMenuItem(o);
      }
    }
    this._environmentDropMenu.selection = Math.max(0, t.indexOf(r));
    this._environmentDropMenu.procedure = this.dropMenuEventHandler;
    this._testedEnvironmentIndex = -1;
    this.testEnvironmentAvailable(false);
  }
  testEnvironmentAvailable(t) {
    if (this._disposed || this._environmentDropMenu == null || this._environmentDropMenu.disposed) return;
    let r = this.getAvailableEnvironments();
    if (this._testedEnvironmentIndex > -1 && this._testedEnvironmentIndex < this._environmentDropMenu.numMenuItems) {
      let C = this._environmentDropMenu.getMenuItemAt(this._testedEnvironmentIndex)?.findChildByName("icon");
      if (C != null) {
        C.assetUri = t ? "help_accept_icon" : "help_decline_icon";
      }
    }
    this._testedEnvironmentIndex++;
    if (this._testedEnvironmentIndex >= r.length) return;
    let a = r[this._testedEnvironmentIndex] ?? "";
    let s = this._configurationComponent?.getProperty(`connection.info.host.${a}`) ?? "";
    let o = (this._configurationComponent?.getProperty(`connection.info.port.${a}`) ?? "").split(",");
    let d = Number.parseInt(String(o[0] ?? "0"), 10) || 0;
    let c = new Socket();
    let f = false;
    this.closeTestSocket();
    this._testSocket = c;
    let l = __name(() => {
      c.removeEventListener?.(FlashEvent.CONNECT, _);
      c.removeEventListener?.(FlashEvent.COMPLETE, u);
      c.removeEventListener?.(FlashEvent.CLOSE, p);
      c.removeEventListener?.(FlashProgressEvent.SOCKET_DATA, m);
      c.removeEventListener?.(SecurityErrorEvent.SECURITY_ERROR, v);
      c.removeEventListener?.(IOErrorEvent.IO_ERROR, w);
      if (this._testSocketCleanup === l) {
        this._testSocketCleanup = null;
      }
      if (this._testSocket === c) {
        this._testSocket = null;
      }
    }, "cleanup");
    let b = __name((I, C) => {
      if (!f) {
        f = true;
        l();
        if (c.connected) {
          c.close();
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
    c.addEventListener(FlashEvent.CONNECT, _);
    c.addEventListener(FlashEvent.COMPLETE, u);
    c.addEventListener(FlashEvent.CLOSE, p);
    c.addEventListener(FlashProgressEvent.SOCKET_DATA, m);
    c.addEventListener(SecurityErrorEvent.SECURITY_ERROR, v);
    c.addEventListener(IOErrorEvent.IO_ERROR, w);
    this._testSocketCleanup = l;
    c.connect(s, d);
  }
  getEnvironmentNames(t) {
    return t.map((r) => this.getEnvironmentName(r));
  }
  dropMenuEventHandler = __name((t, r) => {
    if (t.type !== WindowEvent.WINDOW_EVENT_SELECTED || this._environmentDropMenu == null) return;
    let a = this.getAvailableEnvironments();
    let s = this._environmentDropMenu.selection;
    let o = a[s] ?? "";
    this._selectedEnvironment = o;
    this.dispatchEvent(new FlashEvent(LoginEnvironmentsController.ENVIRONMENT_SELECTED_EVENT));
    t.stopPropagation();
    t.stopImmediatePropagation();
  }, "dropMenuEventHandler");
  closeTestSocket() {
    let t = this._testSocket;
    this._testSocketCleanup?.();
    if (t?.connected) {
      t.close();
    }
  }
};
