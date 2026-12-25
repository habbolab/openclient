var NameChangeView = class NameChangeView {
  constructor(controller) {
    this._controller = controller;
  }
  static {
    __name(this, "NameChangeView");
  }
  static NAME_SUGGESTION_BG_COLOR = 13232628;
  static NAME_SUGGESTION_BG_COLOR_OVER = 11129827;
  static NAME_UPDATE_FUNCTION = "FlashExternalInterface.updateName";
  _window = null;
  _checkedName = null;
  _pendingName = null;
  _mainView = null;
  _nameSelectionWindow = null;
  _confirmationView = null;
  _currentView = null;
  _nameCheckPending = false;
  _nameSuggestionListRenderer = null;
  _disposed = false;
  get id() {
    return NameChangeController.NAME_CHANGE;
  }
  set checkedName(checkedName) {
    this._checkedName = checkedName;
    if (this._pendingName === this._checkedName) {
      this.showConfirmationView();
      return;
    }
    this.setNameAvailableView();
  }
  dispose() {
    if (!this._disposed) {
      this.disposeWindow();
      this._nameSuggestionListRenderer?.dispose();
      this._nameSuggestionListRenderer = null;
      this._controller = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  showMainView() {
    if (this._window == null) {
      this._window = this._controller?.buildXmlWindow("welcome_name_change");
      if (this._window == null) return;
      this._window.center();
      this._window.procedure = this.windowEventHandler;
      this._mainView = this._window.content?.getChildAt(0);
    }
    this._controller?.localization?.registerParameter("tutorial.name_change.current", "name", this._controller.myName);
    this._window.caption = this._controller?.localization?.getLocalization("tutorial.name_change.title.main") ?? "";
    this.showView(this._mainView);
  }
  setNormalView() {
    let infoText = this._window?.findChildByName("info_text");
    if (infoText != null) {
      infoText.text = this._controller?.localization?.getLocalization("help.tutorial.name.info") ?? "";
    }
    let suggestions = this._window?.findChildByName("suggestions");
    if (suggestions != null) {
      suggestions.visible = false;
    }
  }
  setNameAvailableView() {
    if (this._window == null) return;
    this.nameCheckWaitEnd(true);
    if (this._checkedName != null) {
      this._controller?.localization?.registerParameter("help.tutorial.name.available", "name", this._checkedName);
    }
    let infoText = this._window.findChildByName("info_text");
    if (infoText != null) {
      infoText.text = this._controller?.localization?.getLocalization("help.tutorial.name.available") ?? "";
    }
    let input = this._window.findChildByName("input");
    if (input != null && this._checkedName != null) {
      input.text = this._checkedName;
    }
    let suggestions = this._window.findChildByName("suggestions");
    if (suggestions != null) {
      suggestions.visible = false;
    }
  }
  setNameNotAvailableView(resultCode, name, suggestions) {
    this.nameCheckWaitEnd(false);
    if (this._currentView !== this._nameSelectionWindow) {
      this.showSelectionView();
    }
    this._pendingName = null;
    this._checkedName = null;
    if (this._window == null) return;
    let infoText = this._window.findChildByName("info_text");
    if (infoText != null)
      switch (resultCode) {
        case ChangeUserNameResultMessageEvent.ERROR_NAME_IN_USE:
          this._controller?.localization?.registerParameter("help.tutorial.name.taken", "name", name);
          infoText.text = this._controller?.localization?.getLocalization("help.tutorial.name.taken") ?? "";
          break;
        case ChangeUserNameResultMessageEvent.ERROR_NAME_NOT_VALID:
          this._controller?.localization?.registerParameter("help.tutorial.name.invalid", "name", name);
          infoText.text = this._controller?.localization?.getLocalization("help.tutorial.name.invalid") ?? "";
          break;
        case ChangeUserNameResultMessageEvent.ERROR_NAME_TOO_LONG:
          infoText.text = this._controller?.localization?.getLocalization("help.tutorial.name.long") ?? "";
          break;
        case ChangeUserNameResultMessageEvent.ERROR_NAME_TOO_SHORT:
          infoText.text = this._controller?.localization?.getLocalization("help.tutorial.name.short") ?? "";
          break;
        case ChangeUserNameResultMessageEvent.ERROR_NAME_CHANGE_NOT_ALLOWED:
          infoText.text =
            this._controller?.localization?.getLocalization("help.tutorial.name.change_not_allowed") ?? "";
          break;
        case ChangeUserNameResultMessageEvent.ERROR_MERGE_HOTEL_DOWN:
          infoText.text = this._controller?.localization?.getLocalization("help.tutorial.name.merge_hotel_down") ?? "";
          break;
      }
    let suggestionsList = this._window.findChildByName("suggestions");
    if (suggestionsList != null) {
      if (
        resultCode === ChangeUserNameResultMessageEvent.ERROR_MERGE_HOTEL_DOWN ||
        resultCode === ChangeUserNameResultMessageEvent.ERROR_NAME_CHANGE_NOT_ALLOWED
      ) {
        suggestionsList.visible = false;
        return;
      }
      suggestionsList.visible = true;
      this._nameSuggestionListRenderer?.dispose();
      this._nameSuggestionListRenderer = new NameSuggestionListRenderer(this._controller);
      this._nameSuggestionListRenderer.render(suggestions ?? [], suggestionsList);
      for (let i = 0; i < suggestionsList.numChildren; i += 1) {
        let suggestionItem = suggestionsList.getChildAt(i);
        if (suggestionItem != null) {
          suggestionItem.color = NameChangeView.NAME_SUGGESTION_BG_COLOR;
          suggestionItem.addEventListener(WindowMouseEvent.CLICK, this.nameSelected);
          suggestionItem.addEventListener(WindowMouseEvent.OVER, this.nameOver);
          suggestionItem.addEventListener(WindowMouseEvent.OUT, this.nameOut);
        }
      }
    }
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
        infoText.caption =
          this._controller?.localization?.getLocalization("help.tutorial.name.wait_while_checking") ?? "";
      }
    }
    this._nameCheckPending = true;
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
  disposeWindow() {
    this._mainView = null;
    this._nameSelectionWindow = null;
    this._confirmationView = null;
    this._currentView = null;
    this._window?.dispose();
    this._window = null;
  }
  showView(currentView) {
    this._nameCheckPending = false;
    if (this._currentView != null) {
      this._currentView.visible = false;
    }
    this._currentView = currentView;
    if (this._currentView != null) {
      this._currentView.visible = true;
    }
    if (this._window?.content != null && this._currentView != null) {
      this._window.content.width = this._currentView.width;
      this._window.content.height = this._currentView.height;
    }
  }
  showSelectionView() {
    if (this._window != null) {
      if (this._nameSelectionWindow == null) {
        this._nameSelectionWindow = this._controller?.buildXmlWindow("welcome_name_selection");
        if (this._nameSelectionWindow == null) return;
        this._window.content?.addChild(this._nameSelectionWindow);
      }
      this._window.caption = this._controller?.localization?.getLocalization("tutorial.name_change.title.select") ?? "";
      this.selectNameButton?.disable();
      this.setNormalView();
      this.showView(this._nameSelectionWindow);
    }
  }
  showConfirmationView() {
    if (this._window == null) return;
    if (this._confirmationView == null) {
      this._confirmationView = this._controller?.buildXmlWindow("welcome_name_confirmation");
      if (this._confirmationView == null) return;
      this._window.content?.addChild(this._confirmationView);
    }
    this._window.caption = this._controller?.localization?.getLocalization("tutorial.name_change.title.confirm") ?? "";
    let finalName = this._confirmationView.findChildByName("final_name");
    if (finalName != null) {
      finalName.text = this._checkedName ?? "";
    }
    this.showView(this._confirmationView);
    if (ExternalInterface.available) {
      ExternalInterface.call(NameChangeView.NAME_UPDATE_FUNCTION, this._checkedName ?? "");
    }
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
      target.color = NameChangeView.NAME_SUGGESTION_BG_COLOR_OVER;
    }
  }, "nameOver");
  nameOut = __name((event) => {
    let target = event.target;
    if (target != null) {
      target.color = NameChangeView.NAME_SUGGESTION_BG_COLOR;
    }
  }, "nameOut");
  windowEventHandler = __name((windowEvent, windowModel) => {
    if (
      !this._nameCheckPending &&
      windowEvent.type === WindowEvent.WINDOW_EVENT_CHANGE &&
      windowModel.name === "input"
    ) {
      let inputWindow = windowModel;
      if (inputWindow != null) {
        if (inputWindow.text.length > 2) {
          this.selectNameButton?.enable();
        } else {
          this.selectNameButton?.disable();
        }
      }
    }
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (windowModel.name) {
        case "change_name_button":
          this.showSelectionView();
          break;
        case "keep_name_button":
          this._checkedName = this._controller?.myName ?? "";
          this.showConfirmationView();
          break;
        case "check_name_button":
          this._controller?.checkName(this.getName());
          this.nameCheckWaitBegin();
          break;
        case "select_name_button": {
          let name = this.getName();
          if (name.length < 1) return;
          if (this._checkedName !== name) {
            this._pendingName = name;
            this._controller?.checkName(name);
            this.nameCheckWaitBegin();
          } else {
            this.showConfirmationView();
          }
          break;
        }
        case "cancel_selection_button":
          this._controller?.hideView();
          break;
        case "confirm_name_button":
          if (this._checkedName != null) {
            this._controller?.changeName(this._checkedName);
          }
          break;
        case "cancel_confirmation_button":
        case "header_button_close":
          this._controller?.hideView();
          break;
      }
  }, "windowEventHandler");
  get selectNameButton() {
    return this._window?.findChildByName("select_name_button");
  }
  getName() {
    return this._window?.findChildByName("input")?.text ?? "";
  }
};
