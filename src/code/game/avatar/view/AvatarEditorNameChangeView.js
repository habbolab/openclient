var AvatarEditorNameChangeView = class AvatarEditorNameChangeView {
  static {
    __name(this, "AvatarEditorNameChangeView");
  }
  static NAME_SUGGESTION_BG_COLOR = 13232628;
  static NAME_SUGGESTION_BG_COLOR_OVER = 11129827;
  _window = null;
  _mainView;
  _manager;
  _nameSuggestionListRenderer = null;
  _checkedName = "";
  _pendingName = null;
  _nameCheckPending = false;
  constructor(e, t = 0, r = 0) {
    this._mainView = e;
    this._manager = this._mainView.editor.manager;
    let a = this._manager.assets.getAssetByName("avatar_editor_name_change");
    this._window = a != null ? this._manager.windowManager.buildFromXML(a.content) : null;
    if (this._window == null) return;
    this._window.x = t;
    let s = this._manager.windowManager.getDesktop(1)?.width ?? this._window.desktop.width;
    if (this._window.x + this._window.width > s) {
      this._window.x = s - this._window.width;
    }
    this._window.y = r;
    this.initControls();
  }
  focus() {
    this._window?.activate();
  }
  nameCheckWaitBegin() {
    if (this._window != null && !this._window.disposed) {
      this._window.findChildByName("select_name_button")?.disable();
      this._window.findChildByName("check_name_button")?.disable();
      this._window.findChildByName("input")?.disable();
      let e = this._window.findChildByName("info_text");
      if (e != null) {
        e.caption = this._manager?.localization?.getLocalization("help.tutorial.name.wait_while_checking") ?? "";
      }
    }
    this._nameCheckPending = true;
  }
  set checkedName(e) {
    this._checkedName = e;
    if (this._pendingName !== this._checkedName) {
      this.setNameAvailableView();
    }
  }
  get checkedName() {
    return this._checkedName;
  }
  setNameAvailableView() {
    if (this._window == null) return;
    this.nameCheckWaitEnd(true);
    let e = this._window.findChildByName("info_text");
    if (e == null) return;
    this._manager?.localization?.registerParameter("help.tutorial.name.available", "name", this._checkedName);
    e.text = this._manager?.localization?.getLocalization("help.tutorial.name.available") ?? "";
    let t = this._window.findChildByName("input");
    if (t == null) return;
    t.text = this._checkedName;
    let r = this._window.findChildByName("suggestions");
    if (r != null) {
      r.visible = false;
    }
  }
  setNameNotAvailableView(e, t, r) {
    this.nameCheckWaitEnd(false);
    this._pendingName = null;
    this._checkedName = "";
    if (this._window == null) return;
    let a = this._window.findChildByName("info_text");
    if (a == null) return;
    switch (e) {
      case ChangeUserNameResultMessageEvent.ERROR_NAME_IN_USE:
        this._manager?.localization?.registerParameter("help.tutorial.name.taken", "name", t);
        a.text = this._manager?.localization?.getLocalization("help.tutorial.name.taken") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_NOT_VALID:
        this._manager?.localization?.registerParameter("help.tutorial.name.invalid", "name", t);
        a.text = this._manager?.localization?.getLocalization("help.tutorial.name.invalid") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_REQUIRED:
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_TOO_LONG:
        a.text = this._manager?.localization?.getLocalization("help.tutorial.name.long") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_TOO_SHORT:
        a.text = this._manager?.localization?.getLocalization("help.tutorial.name.short") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_CHANGE_NOT_ALLOWED:
        a.text = this._manager?.localization?.getLocalization("help.tutorial.name.change_not_allowed") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_MERGE_HOTEL_DOWN:
        a.text = this._manager?.localization?.getLocalization("help.tutorial.name.merge_hotel_down") ?? "";
        break;
    }
    let s = this._window.findChildByName("suggestions");
    if (s != null) {
      if (
        e === ChangeUserNameResultMessageEvent.ERROR_MERGE_HOTEL_DOWN ||
        e === ChangeUserNameResultMessageEvent.ERROR_NAME_CHANGE_NOT_ALLOWED
      ) {
        s.visible = false;
        return;
      }
      s.visible = true;
      this._nameSuggestionListRenderer?.dispose();
      this._nameSuggestionListRenderer = new AvatarEditorNameSuggestionListRenderer(this._manager);
      this._nameSuggestionListRenderer.render(r, s);
      for (let o = 0; o < s.numChildren; o++) {
        let d = s.getChildAt(o);
        if (d != null) {
          d.color = AvatarEditorNameChangeView.NAME_SUGGESTION_BG_COLOR;
          d.addEventListener(WindowMouseEvent.CLICK, this.nameSelected);
          d.addEventListener(WindowMouseEvent.OVER, this.nameOver);
          d.addEventListener(WindowMouseEvent.OUT, this.nameOut);
        }
      }
    }
  }
  nameCheckWaitEnd(e) {
    if (this._window != null && !this._window.disposed) {
      if (e) {
        this._window.findChildByName("select_name_button")?.enable();
      }
      this._window.findChildByName("check_name_button")?.enable();
      this._window.findChildByName("input")?.enable();
    }
    this._nameCheckPending = false;
  }
  setNormalView() {
    if (this._window == null) return;
    let e = this._window.findChildByName("info_text");
    if (e == null) return;
    e.text = this._manager?.localization?.getLocalization("help.tutorial.name.info") ?? "";
    let t = this._window.findChildByName("suggestions");
    if (t != null) {
      t.visible = false;
    }
  }
  initControls() {
    if (this._window != null) {
      this._window.procedure = this.windowEventHandler;
      this._window.findChildByName("select_name_button")?.disable();
    }
  }
  windowEventHandler = __name((e, t) => {
    if (!this._nameCheckPending && e.type === WindowEvent.WINDOW_EVENT_CHANGE && t.name === "input") {
      let r = this._window?.findChildByName("select_name_button");
      let a = t;
      if (r != null) {
        if (a.text.length > 2) {
          r.enable();
        } else {
          r.disable();
        }
      }
    }
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "check_name_button":
          this._manager?.handler?.checkName(this.getName());
          this.nameCheckWaitBegin();
          break;
      }
  }, "windowEventHandler");
  getName() {
    return this._window?.findChildByName("input")?.text ?? "";
  }
  nameSelected = __name((e) => {
    this.nameCheckWaitEnd(true);
    let t = e.target;
    if (t == null) return;
    this.setNormalView();
    let r = this._window?.findChildByName("input");
    if (r != null) {
      r.text = t.text;
    }
  }, "nameSelected");
  nameOver = __name((e) => {
    let t = e.target;
    if (t != null) {
      t.color = AvatarEditorNameChangeView.NAME_SUGGESTION_BG_COLOR_OVER;
    }
  }, "nameOver");
  nameOut = __name((e) => {
    let t = e.target;
    if (t != null) {
      t.color = AvatarEditorNameChangeView.NAME_SUGGESTION_BG_COLOR;
    }
  }, "nameOut");
};
