var AreaHideFurniWidget = class AreaHideFurniWidget extends RoomWidgetBase {
  static {
    __name(this, "AreaHideFurniWidget");
  }
  static AUTO_SAVE = true;
  static _textNames = [
    "hidearea_info",
    "areaselection_title",
    "areaselection_info",
    "options_title",
    "invisibility_txt",
    "invisibility_info",
    "wallitems_txt",
    "invert_txt",
    "invert_info",
  ];
  _areaSelectionManager = null;
  _window = null;
  _areaHideFurniId = -1;
  _isOn = false;
  _rootX = 0;
  _rootY = 0;
  _width = 0;
  _length = 0;
  _hasUnsavedChanges = false;
  _isSelectingArea = false;
  _areaSelectionActive = false;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager, roomEngine) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this.handler.widget = this;
    this._areaSelectionManager = roomEngine.areaSelectionManager;
  }
  get handler() {
    return this._handler;
  }
  dispose() {
    this.destroyWindow();
    super.dispose();
  }
  open(areaHideFurniId, isOn, rootX, rootY, width, length, invisibility, wallItemsEnabled, invertEnabled) {
    this._areaHideFurniId = areaHideFurniId;
    this._isOn = isOn;
    this._rootX = rootX;
    this._rootY = rootY;
    this._width = width;
    this._length = length;
    this.createWindow();
    this.invisibilityCheckbox.isSelected = invisibility;
    this.wallItemsEnabledCheckbox.isSelected = wallItemsEnabled;
    this.invertEnabledCheckbox.isSelected = invertEnabled;
    this._hasUnsavedChanges = false;
    this._isSelectingArea = false;
    this.updateAreaSelecting();
    this.refreshUI();
  }
  updateStatus(furniId, isOn) {
    if (this.isActive && furniId === this._areaHideFurniId && isOn !== this._isOn) {
      this._isOn = isOn;
      this.updateAreaSelecting();
      this.refreshUI();
    }
  }
  get isActive() {
    return this._window != null && this._window.visible;
  }
  updateAreaSelecting() {
    if (this._isOn) {
      if (this._areaSelectionActive) {
        this._areaSelectionManager?.deactivate();
        this._areaSelectionActive = false;
      }
    } else {
      if (!this._areaSelectionActive) {
        this._areaSelectionActive =
          this._areaSelectionManager?.activate(this.onAreaSelected, RoomAreaHighlightType.HIGHLIGHT_DARKEN) ?? false;
      }
      if (this._areaSelectionActive) {
        this._areaSelectionManager?.setHighlight(this._rootX, this._rootY, this._width, this._length);
      }
    }
  }
  createWindow() {
    if (this._window == null) {
      let content = this.assets?.getAssetByName("area_hide_ui_xml")?.content;
      if (content == null || ((this._window = this.windowManager?.buildFromXML(content)), this._window == null)) return;
      this._window.procedure = this.windowProcedure;
      this.invisibilityCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSettingsChanged);
      this.invisibilityCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onSettingsChanged);
      this.wallItemsEnabledCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSettingsChanged);
      this.wallItemsEnabledCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onSettingsChanged);
      this.invertEnabledCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSettingsChanged);
      this.invertEnabledCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onSettingsChanged);
      this.applyButton.visible = !AreaHideFurniWidget.AUTO_SAVE;
      this._window.center();
    } else this._window.visible = true;
  }
  hideWindow() {
    if (this._window != null) {
      this._window.visible = false;
      if (this._areaSelectionActive) {
        this._areaSelectionManager?.deactivate();
        this._areaSelectionActive = false;
      }
      this._areaHideFurniId = -1;
      this._isOn = false;
      this._rootX = 0;
      this._rootY = 0;
      this._width = 0;
      this._length = 0;
    }
  }
  destroyWindow() {
    this.hideWindow();
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
    }
  }
  refreshUI() {
    if (this._isOn) {
      this.onOffButton.caption = this.localizations?.getLocalization("widget.areahide.button.off") ?? "";
      this.disableContents(true);
    } else {
      this.onOffButton.caption = this.localizations?.getLocalization("widget.areahide.button.on") ?? "";
      this.disableContents(false);
      AreaHideFurniWidget.disableElement(!this._hasUnsavedChanges, this.applyButton);
      AreaHideFurniWidget.disableElement(this._isSelectingArea || !this._areaSelectionActive, this.selectButton);
      AreaHideFurniWidget.disableElement(!this._areaSelectionActive, this.clearButton);
    }
  }
  disableContents(disabled) {
    AreaHideFurniWidget.disableElement(disabled, this.selectButton);
    AreaHideFurniWidget.disableElement(disabled, this.clearButton);
    AreaHideFurniWidget.disableElement(disabled, this.applyButton);
    AreaHideFurniWidget.disableElement(disabled, this.invisibilityCheckbox);
    this.invisibilityCheckbox.blend = disabled ? 0.5 : 1;
    AreaHideFurniWidget.disableElement(disabled, this.wallItemsEnabledCheckbox);
    this.wallItemsEnabledCheckbox.blend = disabled ? 0.5 : 1;
    AreaHideFurniWidget.disableElement(disabled, this.invertEnabledCheckbox);
    this.invertEnabledCheckbox.blend = disabled ? 0.5 : 1;
    for (let textName of AreaHideFurniWidget._textNames) {
      let childByName = this._window?.findChildByName(textName);
      if (childByName != null) {
        childByName.blend = disabled ? 0.5 : 1;
      }
    }
  }
  static disableElement(disabled, windowModel) {
    if (windowModel != null) {
      if (disabled) {
        windowModel.disable();
      } else {
        windowModel.enable();
      }
    }
  }
  onAreaSelected = __name((rootX, rootY, width, length) => {
    this._rootX = rootX;
    this._rootY = rootY;
    this._width = width;
    this._length = length;
    this._isSelectingArea = false;
    this.onSettingsChanged(null);
  }, "onAreaSelected");
  onClickSelect() {
    this._isSelectingArea = true;
    this._areaSelectionManager?.startSelecting();
    this.refreshUI();
  }
  onClickClear() {
    this._areaSelectionManager?.clearHighlight();
  }
  onClickOnOff() {
    this.handler.container?.connection?.send(new UseFurnitureMessageComposer(this._areaHideFurniId));
  }
  onClickApply() {
    if (!(!this._hasUnsavedChanges || AreaHideFurniWidget.AUTO_SAVE)) {
      this.updateData();
      this.applyButton.disable();
    }
  }
  updateData() {
    this.handler.container?.connection?.send(
      new SetAreaHideDataComposer(
        this._areaHideFurniId,
        this._rootX,
        this._rootY,
        this._width,
        this._length,
        this.invisibilityCheckbox.isSelected,
        this.wallItemsEnabledCheckbox.isSelected,
        this.invertEnabledCheckbox.isSelected,
      ),
    );
    this._hasUnsavedChanges = false;
  }
  onSettingsChanged = __name((event) => {
    this._hasUnsavedChanges = true;
    if (AreaHideFurniWidget.AUTO_SAVE) {
      this.updateData();
    }
    this.refreshUI();
  }, "onSettingsChanged");
  windowProcedure = __name((event, target) => {
    if (!(target == null || event.type !== WindowMouseEvent.CLICK))
      switch (target.name) {
        case "apply_button":
          this.onClickApply();
          break;
        case "on_off_button":
          this.onClickOnOff();
          break;
        case "select_button":
          this.onClickSelect();
          break;
        case "clear_button":
          this.onClickClear();
          break;
        case "header_button_close":
          this.hideWindow();
          break;
      }
  }, "windowProcedure");
  get selectButton() {
    this._window?.deactivate();
    return this._window?.findChildByName("select_button");
  }
  get clearButton() {
    return this._window?.findChildByName("clear_button");
  }
  get applyButton() {
    return this._window?.findChildByName("apply_button");
  }
  get onOffButton() {
    return this._window?.findChildByName("on_off_button");
  }
  get invisibilityCheckbox() {
    return this._window?.findChildByName("invisiblity_checkbox");
  }
  get wallItemsEnabledCheckbox() {
    return this._window?.findChildByName("wallitems_checkbox");
  }
  get invertEnabledCheckbox() {
    return this._window?.findChildByName("invert_checkbox");
  }
};
