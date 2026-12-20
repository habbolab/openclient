var DemoCaptchaView = class {
  static {
    __name(this, "DemoCaptchaView");
  }
  dispose() {}
};
var HabboLoginDemoScreen = class HabboLoginDemoScreen extends EventDispatcherWrapper {
  constructor(configurationComponent, assetProvider, loginWindowManager) {
    super();
    this._configurationComponent = configurationComponent;
    this._assetProvider = assetProvider;
    this._loginWindowManager = loginWindowManager;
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
    let childByName = this._window?.findChildByName("useExistingSession");
    return this._tryExistingSession ? true : (childByName?.isSelected ?? false);
  }
  setUseWebApiSelected(t) {
    let childByName = this._window?.findChildByName("useTicket");
    if (childByName != null) {
      if (t) {
        childByName.select();
        return;
      }
      childByName.unselect();
    }
  }
  populateUserList(userListEntries) {
    let childByName = this._window?.findChildByName("list");
    if (childByName == null || this._userListItemTemplate == null) return;
    let childByName2 = this._window?.findChildByName("users_info");
    if (childByName2 != null) {
      childByName2.visible = false;
    }
    childByName.removeListItems();
    this._userListEntries = userListEntries;
    for (let s of userListEntries) {
      let o = this._userListItemTemplate.clone();
      o.id = s.id;
      o.caption = s.name;
      o.procedure = this.listEventHandler;
      childByName.addListItem(o);
    }
  }
  displayResults(t) {
    let childByName = this._window?.findChildByName("text002");
    if (childByName != null) {
      childByName.text = t;
    }
  }
  showError(t, r, a) {
    let childByName = this._window?.findChildByName("users_info");
    if (childByName != null) {
      childByName.caption = `Received error: ${t} regarding message: ${r}`;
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
  populateCharacterList(accounts) {
    this._accounts = accounts;
    let r = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_CHARACTER_UNIQUE_ID);
    let a = [];
    let s = 0;
    for (let o of accounts) {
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
  static getModalXmlWindow(t, assetLibraryCollection, windowManagerComponent, s = "_xml") {
    let o = null;
    try {
      o = assetLibraryCollection?.getAssetByName(t + s) ?? assetLibraryCollection?.getAssetByName(t) ?? null;
      let content = o?.content;
      if (content == null) throw new Error(`Missing xml asset "${t}${s}"`);
      return windowManagerComponent?.buildModalDialogFromXML(content) ?? null;
    } catch (error) {
      throw (
        ErrorReportStorage.addDebugData("Communication", `Failed to build modal window ${t}${s}, ${String(o)}!`),
        error
      );
    }
  }
  createWindow() {
    if (this._window == null) return;
    this._window.center();
    if (true) {
      this._window.caption = `${this._window.caption} (air)`;
      let childByName = this._window.findChildByName("useExistingSession");
      childByName?.disable();
      if (childByName != null) {
        childByName.blend = 0.5;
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
    let childByName = this._window.findChildByName("useTicket");
    childByName?.addEventListener(WindowMouseEvent.CLICK, this.windowEventProcessorCheckbox);
    childByName?.select();
    this._window.findChildByName("useExistingSession")?.unselect();
    if (this._configurationComponent?.getBoolean("try.existing.session")) {
      this._tryExistingSession = true;
      this._window.visible = false;
      this.windowEventProcessor(WindowEvent.allocate(WindowEvent.WINDOW_EVENT_OK, this._window, null, false));
    }
    let childByName2 = this._window.findChildByName("list");
    this._userListItemTemplate = childByName2?.removeListItemAt(0) ?? null;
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
  handleKeyUp(windowKeyboardEvent) {
    if (!windowKeyboardEvent.ctrlKey || this._window == null) return;
    let r = windowKeyboardEvent.keyCode - 49;
    if (r < 0 || r >= 10) return;
    let property = this._configurationComponent?.getProperty(`login.user.${r}.name`) ?? "";
    let property2 = this._configurationComponent?.getProperty(`login.user.${r}.pass`) ?? "";
    let childByName = this._window.findChildByName("name_field");
    let childByName2 = this._window.findChildByName("pwd_field");
    if (property !== "" && childByName != null) {
      childByName.caption = property;
    }
    if (property2 !== "" && childByName2 != null) {
      childByName2.caption = property2;
    }
    childByName?.setSelection(childByName.text.length, childByName.text.length);
    if (windowKeyboardEvent.cancelable) {
      windowKeyboardEvent.preventDefault();
      windowKeyboardEvent.preventWindowOperation();
    }
    windowKeyboardEvent.stopImmediatePropagation();
    windowKeyboardEvent.stopPropagation();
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
    let childByName = this._window?.findChildByName("users_info");
    if (childByName != null) {
      childByName.caption = `Error:

${t}`;
    }
  }
  showInfoMessage(t) {
    let childByName = this._window?.findChildByName("users_info");
    if (childByName != null) {
      childByName.caption = t;
    }
  }
};
