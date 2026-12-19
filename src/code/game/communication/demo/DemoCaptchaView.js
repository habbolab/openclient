var DemoCaptchaView = class {
  static {
    __name(this, "DemoCaptchaView");
  }
  dispose() {}
};
var HabboLoginDemoScreen = class HabboLoginDemoScreen extends EventDispatcherWrapper {
  constructor(t, r, a) {
    super();
    this._configurationComponent = t;
    this._assetProvider = r;
    this._loginWindowManager = a;
    this._modalDialog = HabboLoginDemoScreen.getModalXmlWindow(
      "login_window",
      this._assetProvider,
      this._loginWindowManager,
      "",
    );
    this._window = this._modalDialog?.rootWindow;
    this.createWindow();
  }
  static {
    __name(this, "HabboLoginDemoScreen");
  }
  static INIT_LOGIN = "INIT_LOGIN";
  static AVATAR_SELECTED = "AVATAR_SELECTED";
  static ENVIRONMENT_SELECTED = "ENVIRONMENT_SELECTED";
  name = "";
  password = "";
  _modalDialog = null;
  _window = null;
  _tryExistingSession = false;
  _userListItemTemplate = null;
  _loginBtn = null;
  _nameField = null;
  _passField = null;
  _environmentsController = null;
  _avatarId = 0;
  _accounts = [];
  _selectedAccount = null;
  _userListEntries = [];
  dispose() {
    if (this._modalDialog != null) {
      this._modalDialog.dispose();
      this._modalDialog = null;
    }
    if (this._environmentsController != null) {
      this._environmentsController.removeEventListener(
        LoginEnvironmentsController.ENVIRONMENT_SELECTED_EVENT,
        this.onEnvironmentSelected,
      );
      this._environmentsController.dispose();
      this._environmentsController = null;
    }
    this._window = null;
    this._userListItemTemplate = null;
    this._loginBtn = null;
    this._nameField = null;
    this._passField = null;
    this._selectedAccount = null;
    this._accounts = [];
    this._userListEntries = [];
    this._configurationComponent = null;
    this._assetProvider = null;
    this._loginWindowManager = null;
    super.dispose();
  }
  get avatarId() {
    return this._avatarId;
  }
  get selectedAccount() {
    return this._selectedAccount;
  }
  get selectedEnvironment() {
    return this._environmentsController?.selectedEnvironment ?? "";
  }
  closeLoginWindow() {
    this._modalDialog?.dispose();
    this._modalDialog = null;
  }
  get useWebApi() {
    return this._window?.findChildByName("useTicket")?.isSelected ?? false;
  }
  get useExistingSession() {
    if (true) return false;
    let t = this._window?.findChildByName("useExistingSession");
    return this._tryExistingSession ? true : (t?.isSelected ?? false);
  }
  setUseWebApiSelected(t) {
    let r = this._window?.findChildByName("useTicket");
    if (r != null) {
      if (t) {
        r.select();
        return;
      }
      r.unselect();
    }
  }
  populateUserList(t) {
    let r = this._window?.findChildByName("list");
    if (r == null || this._userListItemTemplate == null) return;
    let a = this._window?.findChildByName("users_info");
    if (a != null) {
      a.visible = false;
    }
    r.removeListItems();
    this._userListEntries = t;
    for (let s of t) {
      let o = this._userListItemTemplate.clone();
      o.id = s.id;
      o.caption = s.name;
      o.procedure = this.listEventHandler;
      r.addListItem(o);
    }
  }
  displayResults(t) {
    let r = this._window?.findChildByName("text002");
    if (r != null) {
      r.text = t;
    }
  }
  showError(t, r, a) {
    let s = this._window?.findChildByName("users_info");
    if (s != null) {
      s.caption = `Received error: ${t} regarding message: ${r}`;
    }
  }
  showLoginScreen() {}
  showRegistrationError(t) {
    this.showErrorMessage("Registration error");
  }
  showInvalidLoginError(t) {
    this.showErrorMessage("Invalid login");
  }
  nameCheckResponse(t, r) {}
  showCaptchaError() {
    this.showErrorMessage("Captcha required, please add your IP to Housekeeping property to avoid this.");
  }
  showAccountError(t) {
    this.showErrorMessage("Error with account during login");
  }
  showLoadingScreen() {
    this.dispose();
  }
  saveLooksError(t) {
    this.showErrorMessage("Save looks error ");
  }
  showTOS() {
    this.showErrorMessage("Web-api wants to show Terms of Service");
  }
  environmentReady() {
    if (this._loginBtn != null) {
      this._loginBtn.enable();
      this._loginBtn.caption = `Login (${this._environmentsController?.selectedEnvironment ?? ""})`;
    }
    if (this._environmentsController != null) {
      this.showInfoMessage(
        `Web Api connection is established for (${this._environmentsController.getEnvironmentName(this._environmentsController.selectedEnvironment)}). Ready to connect.`,
      );
    }
  }
  reselectEnvironment() {
    if (!(this._environmentsController == null || this._environmentsController.selectedEnvironment === "")) {
      this.onEnvironmentSelected();
    }
  }
  submitLogin() {
    this.windowEventProcessor(WindowEvent.allocate(WindowEvent.WINDOW_EVENT_OK, this._window, null, false));
  }
  populateCharacterList(t) {
    this._accounts = t;
    let r = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_CHARACTER_UNIQUE_ID);
    let a = [];
    let s = 0;
    for (let o of t) {
      if (o.uniqueId === r) {
        this._selectedAccount = o;
      }
      a.push({ id: s, name: o.name });
      s++;
    }
    this.populateUserList(a);
  }
  selectAccountByName(t) {
    let r = this._accounts.find((a) => a.name === t) ?? this._accounts[0] ?? null;
    return r == null
      ? false
      : (this.useWebApi ? (this._selectedAccount = r) : (this._avatarId = r.id),
        this.dispatchEvent(new FlashEvent(HabboLoginDemoScreen.AVATAR_SELECTED)),
        true);
  }
  showSelectAvatar(t) {}
  showPromoAvatars(t) {}
  showSelectRoom() {}
  showDisconnectedWithText(t) {
    this.showErrorMessage("Hotel is closed");
  }
  showDisconnected(t, r) {
    this.showErrorMessage(`Disconnected reason: ${r} (${t})`);
  }
  getProperty(t, r) {
    return this._configurationComponent?.getProperty(t, r) ?? "";
  }
  createCaptchaView() {
    return new DemoCaptchaView();
  }
  captchaReady() {}
  static getModalXmlWindow(t, r, a, s = "_xml") {
    let o = null;
    try {
      o = r?.getAssetByName(t + s) ?? r?.getAssetByName(t) ?? null;
      let c = o?.content;
      if (c == null) throw new Error(`Missing xml asset "${t}${s}"`);
      return a?.buildModalDialogFromXML(c) ?? null;
    } catch (d) {
      throw (
        ErrorReportStorage.addDebugData("Communication", `Failed to build modal window ${t}${s}, ${String(o)}!`),
        d
      );
    }
  }
  createWindow() {
    if (this._window == null) return;
    this._window.center();
    if (true) {
      this._window.caption = `${this._window.caption} (air)`;
      let o = this._window.findChildByName("useExistingSession");
      o?.disable();
      if (o != null) {
        o.blend = 0.5;
      }
    }
    this._loginBtn = this._window.findChildByName("login_btn");
    this._nameField = this._window.findChildByName("name_field");
    this._passField = this._window.findChildByName("pwd_field");
    let t = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT);
    this._loginBtn?.addEventListener(WindowMouseEvent.CLICK, this.windowEventProcessor);
    if (this._loginBtn != null) {
      this._loginBtn.caption = t === "" ? "Select environment above" : `Initializing (${t})`;
      this._loginBtn.disable();
    }
    if (this._nameField != null) {
      this._nameField.textBackground = true;
      this._nameField.textBackgroundColor = 16777215;
      this._nameField.text = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_LOGIN_NAME) ?? "";
      this._nameField.focus();
      this._nameField.setSelection(this._nameField.text.length, this._nameField.text.length);
      this._nameField.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.windowEventProcessor);
    }
    if (this._passField != null) {
      this._passField.textBackground = true;
      this._passField.textBackgroundColor = 16777215;
      this._passField.text = CommunicationUtils.restorePassword() ?? "";
      this._passField.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.windowEventProcessor);
    }
    let r = this._window.findChildByName("useTicket");
    r?.addEventListener(WindowMouseEvent.CLICK, this.windowEventProcessorCheckbox);
    r?.select();
    this._window.findChildByName("useExistingSession")?.unselect();
    if (this._configurationComponent?.getBoolean("try.existing.session")) {
      this._tryExistingSession = true;
      this._window.visible = false;
      this.windowEventProcessor(WindowEvent.allocate(WindowEvent.WINDOW_EVENT_OK, this._window, null, false));
    }
    let s = this._window.findChildByName("list");
    this._userListItemTemplate = s?.removeListItemAt(0) ?? null;
    this._environmentsController = new LoginEnvironmentsController(
      this._window.findChildByName("environment_list"),
      this._configurationComponent,
      this._loginWindowManager,
      this._assetProvider,
    );
    this._environmentsController.addEventListener(
      LoginEnvironmentsController.ENVIRONMENT_SELECTED_EVENT,
      this.onEnvironmentSelected,
    );
  }
  onEnvironmentSelected = __name((t = null) => {
    this.dispatchEvent(new FlashEvent(HabboLoginDemoScreen.ENVIRONMENT_SELECTED));
    this._loginBtn?.disable();
    if (this._loginBtn != null) {
      this._loginBtn.caption = `Initializing (${this._environmentsController?.selectedEnvironment ?? ""})`;
    }
    if (this._environmentsController != null) {
      this.showInfoMessage(
        `Initializing Web Api connection to (${this._environmentsController.getEnvironmentName(this._environmentsController.selectedEnvironment)})`,
      );
    }
  }, "onEnvironmentSelected");
  handleKeyUp(t) {
    if (!t.ctrlKey || this._window == null) return;
    let r = t.keyCode - 49;
    if (r < 0 || r >= 10) return;
    let a = this._configurationComponent?.getProperty(`login.user.${r}.name`) ?? "";
    let s = this._configurationComponent?.getProperty(`login.user.${r}.pass`) ?? "";
    let o = this._window.findChildByName("name_field");
    let d = this._window.findChildByName("pwd_field");
    if (a !== "" && o != null) {
      o.caption = a;
    }
    if (s !== "" && d != null) {
      d.caption = s;
    }
    o?.setSelection(o.text.length, o.text.length);
    if (t.cancelable) {
      t.preventDefault();
      t.preventWindowOperation();
    }
    t.stopImmediatePropagation();
    t.stopPropagation();
  }
  windowEventProcessor = __name((t = null, r = null) => {
    if (!(t?.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP && (this.handleKeyUp(t), t.keyCode !== 13))) {
      this.name = this._nameField?.text ?? "";
      this.password = this._passField?.text ?? "";
      CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_LOGIN_NAME, this.name);
      this._environmentsController?.stopEnvironmentTests();
      this.dispatchEvent(new FlashEvent(HabboLoginDemoScreen.INIT_LOGIN));
      this._loginBtn?.disable();
    }
  }, "windowEventProcessor");
  windowEventProcessorCheckbox = __name((t = null, r = null) => {
    this._loginBtn?.enable();
  }, "windowEventProcessorCheckbox");
  listEventHandler = __name((t, r) => {
    if (t.type !== WindowMouseEvent.CLICK) return;
    let a = this._accounts[r.id] ?? null;
    if (a != null) {
      if (this.useWebApi) {
        this._selectedAccount = a;
      } else {
        this._avatarId = a.id;
      }
      this.dispatchEvent(new FlashEvent(HabboLoginDemoScreen.AVATAR_SELECTED));
    }
  }, "listEventHandler");
  showErrorMessage(t) {
    let r = this._window?.findChildByName("users_info");
    if (r != null) {
      r.caption = `Error:

${t}`;
    }
  }
  showInfoMessage(t) {
    let r = this._window?.findChildByName("users_info");
    if (r != null) {
      r.caption = t;
    }
  }
};
