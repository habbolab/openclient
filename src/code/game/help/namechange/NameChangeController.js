var NameChangeController = class {
  constructor(habboHelp) {
    this._habboHelp = habboHelp;
    let communicationManager = this._habboHelp?.communicationManager;
    communicationManager?.addHabboConnectionMessageEvent(new UserObjectEvent(this.onUserObject));
    communicationManager?.addHabboConnectionMessageEvent(new UserNameChangedMessageEvent(this.onUserNameChange));
    communicationManager?.addHabboConnectionMessageEvent(
      new ChangeUserNameResultMessageEvent(this.onChangeUserNameResult),
    );
    communicationManager?.addHabboConnectionMessageEvent(
      new CheckUserNameResultMessageEvent(this.onCheckUserNameResult),
    );
  }
  static {
    __name(this, "NameChangeController");
  }
  static NAME_CHANGE = "TUI_NAME_VIEW";
  _disposed = false;
  _nameChangeView = null;
  _ownUserName = "";
  _sessionUserId = 0;
  get assets() {
    return this._habboHelp?.assets ?? null;
  }
  get localization() {
    return this._habboHelp?.localization ?? null;
  }
  get myName() {
    return this._ownUserName;
  }
  get ownUserName() {
    return this._ownUserName;
  }
  get ownUserId() {
    return this._sessionUserId;
  }
  dispose() {
    if (!this._disposed) {
      this.disposeView();
      this._habboHelp = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  showView() {
    if (this._nameChangeView == null || this._nameChangeView.disposed) {
      this._nameChangeView = new NameChangeView(this);
    }
    this._nameChangeView.showMainView();
    this.prepareForTutorial();
  }
  buildXmlWindow(e, t = 1) {
    let assets = this._habboHelp?.assets;
    let windowManager = this._habboHelp?.windowManager;
    if (assets == null || windowManager == null) return null;
    let content = assets.getAssetByName(`${e}_xml`)?.content;
    return content == null ? null : windowManager.buildFromXML(content, t);
  }
  disposeView() {
    this._nameChangeView?.dispose();
    this._nameChangeView = null;
  }
  hideView() {
    this.disposeView();
  }
  setRoomSessionStatus(e) {
    if (!e) {
      this.disposeView();
    }
  }
  prepareForTutorial() {
    this._habboHelp?.events?.dispatchEvent?.(
      new HabboHelpTutorialEvent(HabboHelpTutorialEvent.AVATAR_EDITOR_TUTORIAL_START),
    );
  }
  windowProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK && windowModel.name === "header_button_close") {
      this.disposeView();
    }
  }
  changeName(e) {
    this._habboHelp?.sendMessage(new ChangeUserNameInRoomMessageComposer(e));
  }
  checkName(e) {
    this._habboHelp?.sendMessage(new CheckUserNameMessageComposer(e));
  }
  onUserNameChanged(event) {
    let localization = this._habboHelp?.localization;
    let windowManager = this._habboHelp?.windowManager;
    if (!(localization == null || windowManager == null)) {
      localization.registerParameter("help.tutorial.name.changed", "name", event);
      windowManager.alert("${generic.notice}", "${help.tutorial.name.changed}", 0, (...a) => {
        a[0]?.dispose();
      });
    }
  }
  onChangeUserNameResult = __name((e) => {
    let t = ClassUtils.getParserAs(e, ChangeUserNameResultMessageParser);
    if (t != null && t != null) {
      if (t.resultCode === ChangeUserNameResultMessageEvent.NAME_OK) {
        this.onUserNameChanged(t.name);
        this.hideView();
      } else {
        this._nameChangeView?.setNameNotAvailableView(t.resultCode, t.name, t.nameSuggestions);
      }
    }
  }, "onChangeUserNameResult");
  onCheckUserNameResult = __name((e) => {
    if (this._nameChangeView == null) return;
    let t = ClassUtils.getParserAs(e, CheckUserNameResultMessageParser);
    if (t != null && t != null) {
      if (t.resultCode === ChangeUserNameResultMessageEvent.NAME_OK) {
        this._nameChangeView.checkedName = t.name;
      } else {
        this._nameChangeView.setNameNotAvailableView(t.resultCode, t.name, t.nameSuggestions);
      }
    }
  }, "onCheckUserNameResult");
  onUserObject = __name((e) => {
    let t = ClassUtils.getParserAs(e, UserObjectMessageParser);
    if (t != null) {
      this._sessionUserId = t.id;
      this._ownUserName = t.name;
    }
  }, "onUserObject");
  onUserNameChange = __name((e) => {
    let t = ClassUtils.getParserAs(e, UserNameChangedMessageParser);
    if (t != null && this._sessionUserId === t.webId) {
      this._ownUserName = t.newName;
    }
  }, "onUserNameChange");
};
