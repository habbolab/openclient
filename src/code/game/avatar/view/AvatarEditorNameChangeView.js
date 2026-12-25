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
    let avatarEditorNameChange = this._manager.assets.getAssetByName("avatar_editor_name_change");
    this._window =
      avatarEditorNameChange != null ? this._manager.windowManager.buildFromXML(avatarEditorNameChange.content) : null;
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
  isNameCheckPendingFor(name) {
    return this._nameCheckPending && this.getName() === name;
  }
  nameCheckWaitBegin() {
    if (this._window != null && !this._window.disposed) {
      this._window.findChildByName("select_name_button")?.disable();
      this._window.findChildByName("check_name_button")?.disable();
      this._window.findChildByName("input")?.disable();
      let infoText = this._window.findChildByName("info_text");
      if (infoText != null) {
        infoText.caption = this._manager?.localization?.getLocalization("help.tutorial.name.wait_while_checking") ?? "";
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
    let infoText = this._window.findChildByName("info_text");
    if (infoText == null) return;
    this._manager?.localization?.registerParameter("help.tutorial.name.available", "name", this._checkedName);
    infoText.text = this._manager?.localization?.getLocalization("help.tutorial.name.available") ?? "";
    let input = this._window.findChildByName("input");
    if (input == null) return;
    input.text = this._checkedName;
    let suggestions = this._window.findChildByName("suggestions");
    if (suggestions != null) {
      suggestions.visible = false;
    }
  }
  setNameNotAvailableView(resultCode, name, suggestions) {
    this.nameCheckWaitEnd(false);
    this._pendingName = null;
    this._checkedName = "";
    if (this._window == null) return;
    let infoText = this._window.findChildByName("info_text");
    if (infoText == null) return;
    switch (resultCode) {
      case ChangeUserNameResultMessageEvent.ERROR_NAME_IN_USE:
        this._manager?.localization?.registerParameter("help.tutorial.name.taken", "name", name);
        infoText.text = this._manager?.localization?.getLocalization("help.tutorial.name.taken") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_NOT_VALID:
        this._manager?.localization?.registerParameter("help.tutorial.name.invalid", "name", name);
        infoText.text = this._manager?.localization?.getLocalization("help.tutorial.name.invalid") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_REQUIRED:
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_TOO_LONG:
        infoText.text = this._manager?.localization?.getLocalization("help.tutorial.name.long") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_TOO_SHORT:
        infoText.text = this._manager?.localization?.getLocalization("help.tutorial.name.short") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_CHANGE_NOT_ALLOWED:
        infoText.text = this._manager?.localization?.getLocalization("help.tutorial.name.change_not_allowed") ?? "";
        break;
      case ChangeUserNameResultMessageEvent.ERROR_MERGE_HOTEL_DOWN:
        infoText.text = this._manager?.localization?.getLocalization("help.tutorial.name.merge_hotel_down") ?? "";
        break;
    }
    let suggestionsPanel = this._window.findChildByName("suggestions");
    if (suggestionsPanel != null) {
      if (
        resultCode === ChangeUserNameResultMessageEvent.ERROR_MERGE_HOTEL_DOWN ||
        resultCode === ChangeUserNameResultMessageEvent.ERROR_NAME_CHANGE_NOT_ALLOWED
      ) {
        suggestionsPanel.visible = false;
        return;
      }
      suggestionsPanel.visible = true;
      this._nameSuggestionListRenderer?.dispose();
      this._nameSuggestionListRenderer = new AvatarEditorNameSuggestionListRenderer(this._manager);
      this._nameSuggestionListRenderer.render(suggestions, suggestionsPanel);
      for (let i = 0; i < suggestionsPanel.numChildren; i++) {
        let suggestionWindow = suggestionsPanel.getChildAt(i);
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
    let infoText = this._window.findChildByName("info_text");
    if (infoText == null) return;
    infoText.text = this._manager?.localization?.getLocalization("help.tutorial.name.info") ?? "";
    let suggestions = this._window.findChildByName("suggestions");
    if (suggestions != null) {
      suggestions.visible = false;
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
      let selectNameButton = this._window?.findChildByName("select_name_button");
      let inputField = target;
      if (selectNameButton != null) {
        if (inputField.text.length > 2) {
          selectNameButton.enable();
        } else {
          selectNameButton.disable();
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
    let input = this._window?.findChildByName("input");
    if (input != null) {
      input.text = target.text;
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
