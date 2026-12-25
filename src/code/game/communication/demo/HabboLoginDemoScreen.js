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
    let useExistingSession = this._window?.findChildByName("useExistingSession");
    return this._tryExistingSession ? true : (useExistingSession?.isSelected ?? false);
  }
  setUseWebApiSelected(selected) {
    let useTicket = this._window?.findChildByName("useTicket");
    if (useTicket != null) {
      if (selected) {
        useTicket.select();
        return;
      }
      useTicket.unselect();
    }
  }
  populateUserList(userListEntries) {
    let list = this._window?.findChildByName("list");
    if (list == null || this._userListItemTemplate == null) return;
    let usersInfo = this._window?.findChildByName("users_info");
    if (usersInfo != null) {
      usersInfo.visible = false;
    }
    list.removeListItems();
    this._userListEntries = userListEntries;
    for (let entry of userListEntries) {
      let item = this._userListItemTemplate.clone();
      item.id = entry.id;
      item.caption = entry.name;
      item.procedure = this.listEventHandler;
      list.addListItem(item);
    }
  }
  displayResults(text) {
    let textField = this._window?.findChildByName("text002");
    if (textField != null) {
      textField.text = text;
    }
  }
  showError(errorCode, messageId, unused) {
    let usersInfo = this._window?.findChildByName("users_info");
    if (usersInfo != null) {
      usersInfo.caption = `Received error: ${errorCode} regarding message: ${messageId}`;
    }
  }
  showLoginScreen() {}
  showRegistrationError(errorData) {
    this.showErrorMessage("Registration error");
  }
  showInvalidLoginError(errorData) {
    this.showErrorMessage("Invalid login");
  }
  nameCheckResponse(response, isNameCheck) {}
  showCaptchaError() {
    this.showErrorMessage("Captcha required, please add your IP to Housekeeping property to avoid this.");
  }
  showAccountError(errorData) {
    this.showErrorMessage("Error with account during login");
  }
  showLoadingScreen() {
    this.dispose();
  }
  saveLooksError(errorData) {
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
    let characterUniqueId = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_CHARACTER_UNIQUE_ID);
    let entries = [];
    let index = 0;
    for (let account of accounts) {
      if (account.uniqueId === characterUniqueId) {
        this._selectedAccount = account;
      }
      entries.push({ id: index, name: account.name });
      index++;
    }
    this.populateUserList(entries);
  }
  selectAccountByName(name) {
    let account = this._accounts.find((candidate) => candidate.name === name) ?? this._accounts[0] ?? null;
    return account == null
      ? false
      : (this.useWebApi ? (this._selectedAccount = account) : (this._avatarId = account.id),
        this.dispatchEvent(new FlashEvent(HabboLoginDemoScreen.AVATAR_SELECTED)),
        true);
  }
  showSelectAvatar(response) {}
  showPromoAvatars(looks) {}
  showSelectRoom() {}
  showDisconnectedWithText(text) {
    this.showErrorMessage("Hotel is closed");
  }
  showDisconnected(reason, message) {
    this.showErrorMessage(`Disconnected reason: ${message} (${reason})`);
  }
  getProperty(key, defaultValue) {
    return this._configurationComponent?.getProperty(key, defaultValue) ?? "";
  }
  createCaptchaView() {
    return new DemoCaptchaView();
  }
  captchaReady() {}
  static getModalXmlWindow(assetName, assetLibraryCollection, windowManagerComponent, suffix = "_xml") {
    let asset = null;
    try {
      asset =
        assetLibraryCollection?.getAssetByName(assetName + suffix) ??
        assetLibraryCollection?.getAssetByName(assetName) ??
        null;
      let content = asset?.content;
      if (content == null) throw new Error(`Missing xml asset "${assetName}${suffix}"`);
      return windowManagerComponent?.buildModalDialogFromXML(content) ?? null;
    } catch (error) {
      throw (
        ErrorReportStorage.addDebugData(
          "Communication",
          `Failed to build modal window ${assetName}${suffix}, ${String(asset)}!`,
        ),
        error
      );
    }
  }
  createWindow() {
    if (this._window == null) return;
    this._window.center();
    if (true) {
      this._window.caption = `${this._window.caption} (air)`;
      let useExistingSession = this._window.findChildByName("useExistingSession");
      useExistingSession?.disable();
      if (useExistingSession != null) {
        useExistingSession.blend = 0.5;
      }
    }
    this._loginBtn = this._window.findChildByName("login_btn");
    this._nameField = this._window.findChildByName("name_field");
    this._passField = this._window.findChildByName("pwd_field");
    let environment = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT);
    this._loginBtn?.addEventListener(WindowMouseEvent.CLICK, this.windowEventProcessor);
    if (this._loginBtn != null) {
      this._loginBtn.caption = environment === "" ? "Select environment above" : `Initializing (${environment})`;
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
    let useTicket = this._window.findChildByName("useTicket");
    useTicket?.addEventListener(WindowMouseEvent.CLICK, this.windowEventProcessorCheckbox);
    useTicket?.select();
    this._window.findChildByName("useExistingSession")?.unselect();
    if (this._configurationComponent?.getBoolean("try.existing.session")) {
      this._tryExistingSession = true;
      this._window.visible = false;
      this.windowEventProcessor(WindowEvent.allocate(WindowEvent.WINDOW_EVENT_OK, this._window, null, false));
    }
    let list = this._window.findChildByName("list");
    this._userListItemTemplate = list?.removeListItemAt(0) ?? null;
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
  onEnvironmentSelected = __name((event = null) => {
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
    let userIndex = windowKeyboardEvent.keyCode - 49;
    if (userIndex < 0 || userIndex >= 10) return;
    let userName = this._configurationComponent?.getProperty(`login.user.${userIndex}.name`) ?? "";
    let userPassword = this._configurationComponent?.getProperty(`login.user.${userIndex}.pass`) ?? "";
    let nameField = this._window.findChildByName("name_field");
    let passField = this._window.findChildByName("pwd_field");
    if (userName !== "" && nameField != null) {
      nameField.caption = userName;
    }
    if (userPassword !== "" && passField != null) {
      passField.caption = userPassword;
    }
    nameField?.setSelection(nameField.text.length, nameField.text.length);
    if (windowKeyboardEvent.cancelable) {
      windowKeyboardEvent.preventDefault();
      windowKeyboardEvent.preventWindowOperation();
    }
    windowKeyboardEvent.stopImmediatePropagation();
    windowKeyboardEvent.stopPropagation();
  }
  windowEventProcessor = __name((event = null, window = null) => {
    if (!(event?.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP && (this.handleKeyUp(event), event.keyCode !== 13))) {
      this.name = this._nameField?.text ?? "";
      this.password = this._passField?.text ?? "";
      CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_LOGIN_NAME, this.name);
      this._environmentsController?.stopEnvironmentTests();
      this.dispatchEvent(new FlashEvent(HabboLoginDemoScreen.INIT_LOGIN));
      this._loginBtn?.disable();
    }
  }, "windowEventProcessor");
  windowEventProcessorCheckbox = __name((event = null, window = null) => {
    this._loginBtn?.enable();
  }, "windowEventProcessorCheckbox");
  listEventHandler = __name((event, window) => {
    if (event.type !== WindowMouseEvent.CLICK) return;
    let account = this._accounts[window.id] ?? null;
    if (account != null) {
      if (this.useWebApi) {
        this._selectedAccount = account;
      } else {
        this._avatarId = account.id;
      }
      this.dispatchEvent(new FlashEvent(HabboLoginDemoScreen.AVATAR_SELECTED));
    }
  }, "listEventHandler");
  showErrorMessage(message) {
    let usersInfo = this._window?.findChildByName("users_info");
    if (usersInfo != null) {
      usersInfo.caption = `Error:

${message}`;
    }
  }
  showInfoMessage(message) {
    let usersInfo = this._window?.findChildByName("users_info");
    if (usersInfo != null) {
      usersInfo.caption = message;
    }
  }
};
