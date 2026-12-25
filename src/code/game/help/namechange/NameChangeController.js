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
  buildXmlWindow(assetName, layer = 1) {
    let assets = this._habboHelp?.assets;
    let windowManager = this._habboHelp?.windowManager;
    if (assets == null || windowManager == null) return null;
    let content = assets.getAssetByName(`${assetName}_xml`)?.content;
    return content == null ? null : windowManager.buildFromXML(content, layer);
  }
  disposeView() {
    this._nameChangeView?.dispose();
    this._nameChangeView = null;
  }
  hideView() {
    this.disposeView();
  }
  setRoomSessionStatus(inRoom) {
    if (!inRoom) {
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
  changeName(name) {
    this._habboHelp?.sendMessage(new ChangeUserNameInRoomMessageComposer(name));
  }
  checkName(name) {
    this._habboHelp?.sendMessage(new CheckUserNameMessageComposer(name));
  }
  onUserNameChanged(event) {
    let localization = this._habboHelp?.localization;
    let windowManager = this._habboHelp?.windowManager;
    if (!(localization == null || windowManager == null)) {
      localization.registerParameter("help.tutorial.name.changed", "name", event);
      windowManager.alert("${generic.notice}", "${help.tutorial.name.changed}", 0, (...args) => {
        args[0]?.dispose();
      });
    }
  }
  onChangeUserNameResult = __name((event) => {
    let parser = ClassUtils.getParserAs(event, ChangeUserNameResultMessageParser);
    if (parser != null && parser != null) {
      if (parser.resultCode === ChangeUserNameResultMessageEvent.NAME_OK) {
        this.onUserNameChanged(parser.name);
        this.hideView();
      } else {
        this._nameChangeView?.setNameNotAvailableView(parser.resultCode, parser.name, parser.nameSuggestions);
      }
    }
  }, "onChangeUserNameResult");
  onCheckUserNameResult = __name((event) => {
    if (this._nameChangeView == null) return;
    let parser = ClassUtils.getParserAs(event, CheckUserNameResultMessageParser);
    if (!(parser == null || !this._nameChangeView.isNameCheckPendingFor(parser.name))) {
      if (parser.resultCode === ChangeUserNameResultMessageEvent.NAME_OK) {
        this._nameChangeView.checkedName = parser.name;
      } else {
        this._nameChangeView.setNameNotAvailableView(parser.resultCode, parser.name, parser.nameSuggestions);
      }
    }
  }, "onCheckUserNameResult");
  onUserObject = __name((event) => {
    let parser = ClassUtils.getParserAs(event, UserObjectMessageParser);
    if (parser != null) {
      this._sessionUserId = parser.id;
      this._ownUserName = parser.name;
    }
  }, "onUserObject");
  onUserNameChange = __name((event) => {
    let parser = ClassUtils.getParserAs(event, UserNameChangedMessageParser);
    if (parser != null && this._sessionUserId === parser.webId) {
      this._ownUserName = parser.newName;
    }
  }, "onUserNameChange");
};
