var NameChangeController = class {
  constructor(e) {
    this._habboHelp = e;
    let t = this._habboHelp?.communicationManager;
    t?.addHabboConnectionMessageEvent(new UserObjectEvent(this.onUserObject));
    t?.addHabboConnectionMessageEvent(new UserNameChangedMessageEvent(this.onUserNameChange));
    t?.addHabboConnectionMessageEvent(new ChangeUserNameResultMessageEvent(this.onChangeUserNameResult));
    t?.addHabboConnectionMessageEvent(new CheckUserNameResultMessageEvent(this.onCheckUserNameResult));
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
    let r = this._habboHelp?.assets;
    let a = this._habboHelp?.windowManager;
    if (r == null || a == null) return null;
    let o = r.getAssetByName(`${e}_xml`)?.content;
    return o == null ? null : a.buildFromXML(o, t);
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
  windowProcedure(e, t) {
    if (e.type === WindowMouseEvent.CLICK && t.name === "header_button_close") {
      this.disposeView();
    }
  }
  changeName(e) {
    this._habboHelp?.sendMessage(new ChangeUserNameInRoomMessageComposer(e));
  }
  checkName(e) {
    this._habboHelp?.sendMessage(new CheckUserNameMessageComposer(e));
  }
  onUserNameChanged(e) {
    let t = this._habboHelp?.localization;
    let r = this._habboHelp?.windowManager;
    if (!(t == null || r == null)) {
      t.registerParameter("help.tutorial.name.changed", "name", e);
      r.alert("${generic.notice}", "${help.tutorial.name.changed}", 0, (...a) => {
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
