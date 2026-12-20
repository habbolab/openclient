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
  constructor(mainView, x = 0, y = 0) {
    this._mainView = mainView;
    this._manager = this._mainView.editor.manager;
    let assetByName = this._manager.assets.getAssetByName("avatar_editor_name_change");
    this._window = assetByName != null ? this._manager.windowManager.buildFromXML(assetByName.content) : null;
    if (this._window == null) return;
    this._window.x = x;
    let width = this._manager.windowManager.getDesktop(1)?.width ?? this._window.desktop.width;
    if (this._window.x + this._window.width > width) {
      this._window.x = width - this._window.width;
    }
    this._window.y = y;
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
      let childByName = this._window.findChildByName("info_text");
      if (childByName != null) {
        childByName.caption =
          this._manager?.localization?.getLocalization("help.tutorial.name.wait_while_checking") ?? "";
      }
    }
    this._nameCheckPending = true;
  }
  set checkedName(checkedName) {
    this._checkedName = checkedName;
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
    let childByName = this._window.findChildByName("info_text");
    if (childByName == null) return;
    this._manager?.localization?.registerParameter("help.tutorial.name.available", "name", this._checkedName);
    childByName.text = this._manager?.localization?.getLocalization("help.tutorial.name.available") ?? "";
    let childByName2 = this._window.findChildByName("input");
    if (childByName2 == null) return;
    childByName2.text = this._checkedName;
    let childByName3 = this._window.findChildByName("suggestions");
    if (childByName3 != null) {
      childByName3.visible = false;
    }
  }
  setNameNotAvailableView(resultCode, name, suggestions) {
    this.nameCheckWaitEnd(false);
    this._pendingName = null;
    this._checkedName = "";
    if (this._window == null) return;
    let childByName = this._window.findChildByName("info_text");
    if (childByName == null) return;
    switch (resultCode) {
      case ChangeUserNameResultMessageEvent.ERROR_NAME_IN_USE:
        this._manager?.localization?.registerParameter("help.tutorial.name.taken", "name", name);
        childByName.text = this._manager?.localization?.getLocalization("help.tutorial.name.taken") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_NOT_VALID:
        this._manager?.localization?.registerParameter("help.tutorial.name.invalid", "name", name);
        childByName.text = this._manager?.localization?.getLocalization("help.tutorial.name.invalid") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_REQUIRED:
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_TOO_LONG:
        childByName.text = this._manager?.localization?.getLocalization("help.tutorial.name.long") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_TOO_SHORT:
        childByName.text = this._manager?.localization?.getLocalization("help.tutorial.name.short") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_CHANGE_NOT_ALLOWED:
        childByName.text = this._manager?.localization?.getLocalization("help.tutorial.name.change_not_allowed") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_MERGE_HOTEL_DOWN:
        childByName.text = this._manager?.localization?.getLocalization("help.tutorial.name.merge_hotel_down") ?? "";
        break;
    }
    let childByName2 = this._window.findChildByName("suggestions");
    if (childByName2 != null) {
      if (
        resultCode === ChangeUserNameResultMessageEvent.ERROR_MERGE_HOTEL_DOWN ||
        resultCode === ChangeUserNameResultMessageEvent.ERROR_NAME_CHANGE_NOT_ALLOWED
      ) {
        childByName2.visible = false;
        return;
      }
      childByName2.visible = true;
      this._nameSuggestionListRenderer?.dispose();
      this._nameSuggestionListRenderer = new AvatarEditorNameSuggestionListRenderer(this._manager);
      this._nameSuggestionListRenderer.render(suggestions, childByName2);
      for (let i = 0; i < childByName2.numChildren; i++) {
        let suggestionWindow = childByName2.getChildAt(i);
        if (suggestionWindow != null) {
          suggestionWindow.color = AvatarEditorNameChangeView.NAME_SUGGESTION_BG_COLOR;
          suggestionWindow.addEventListener(WindowMouseEvent.CLICK, this.nameSelected);
          suggestionWindow.addEventListener(WindowMouseEvent.OVER, this.nameOver);
          suggestionWindow.addEventListener(WindowMouseEvent.OUT, this.nameOut);
        }
      }
    }
  }
  nameCheckWaitEnd(enableSelectButton) {
    if (this._window != null && !this._window.disposed) {
      if (enableSelectButton) {
        this._window.findChildByName("select_name_button")?.enable();
      }
      this._window.findChildByName("check_name_button")?.enable();
      this._window.findChildByName("input")?.enable();
    }
    this._nameCheckPending = false;
  }
  setNormalView() {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("info_text");
    if (childByName == null) return;
    childByName.text = this._manager?.localization?.getLocalization("help.tutorial.name.info") ?? "";
    let childByName2 = this._window.findChildByName("suggestions");
    if (childByName2 != null) {
      childByName2.visible = false;
    }
  }
  initControls() {
    if (this._window != null) {
      this._window.procedure = this.windowEventHandler;
      this._window.findChildByName("select_name_button")?.disable();
    }
  }
  windowEventHandler = __name((event, target) => {
    if (!this._nameCheckPending && event.type === WindowEvent.WINDOW_EVENT_CHANGE && target.name === "input") {
      let childByName = this._window?.findChildByName("select_name_button");
      let inputField = target;
      if (childByName != null) {
        if (inputField.text.length > 2) {
          childByName.enable();
        } else {
          childByName.disable();
        }
      }
    }
    if (event.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case "check_name_button":
          this._manager?.handler?.checkName(this.getName());
          this.nameCheckWaitBegin();
          break;
      }
  }, "windowEventHandler");
  getName() {
    return this._window?.findChildByName("input")?.text ?? "";
  }
  nameSelected = __name((event) => {
    this.nameCheckWaitEnd(true);
    let target = event.target;
    if (target == null) return;
    this.setNormalView();
    let childByName = this._window?.findChildByName("input");
    if (childByName != null) {
      childByName.text = target.text;
    }
  }, "nameSelected");
  nameOver = __name((event) => {
    let target = event.target;
    if (target != null) {
      target.color = AvatarEditorNameChangeView.NAME_SUGGESTION_BG_COLOR_OVER;
    }
  }, "nameOver");
  nameOut = __name((event) => {
    let target = event.target;
    if (target != null) {
      target.color = AvatarEditorNameChangeView.NAME_SUGGESTION_BG_COLOR;
    }
  }, "nameOut");
};
