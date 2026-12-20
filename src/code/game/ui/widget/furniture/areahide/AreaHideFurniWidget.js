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
  open(areaHideFurniId, t, rootX, rootY, width, length, d, c, f) {
    this._areaHideFurniId = areaHideFurniId;
    this._isOn = t;
    this._rootX = rootX;
    this._rootY = rootY;
    this._width = width;
    this._length = length;
    this.createWindow();
    this.invisibilityCheckbox.isSelected = d;
    this.wallItemsEnabledCheckbox.isSelected = c;
    this.invertEnabledCheckbox.isSelected = f;
    this._hasUnsavedChanges = false;
    this._isSelectingArea = false;
    this.updateAreaSelecting();
    this.refreshUI();
  }
  updateStatus(e, t) {
    if (this.isActive && e === this._areaHideFurniId && t !== this._isOn) {
      this._isOn = t;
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
  disableContents(e) {
    AreaHideFurniWidget.disableElement(e, this.selectButton);
    AreaHideFurniWidget.disableElement(e, this.clearButton);
    AreaHideFurniWidget.disableElement(e, this.applyButton);
    AreaHideFurniWidget.disableElement(e, this.invisibilityCheckbox);
    this.invisibilityCheckbox.blend = e ? 0.5 : 1;
    AreaHideFurniWidget.disableElement(e, this.wallItemsEnabledCheckbox);
    this.wallItemsEnabledCheckbox.blend = e ? 0.5 : 1;
    AreaHideFurniWidget.disableElement(e, this.invertEnabledCheckbox);
    this.invertEnabledCheckbox.blend = e ? 0.5 : 1;
    for (let t of AreaHideFurniWidget._textNames) {
      let childByName = this._window?.findChildByName(t);
      if (childByName != null) {
        childByName.blend = e ? 0.5 : 1;
      }
    }
  }
  static disableElement(e, windowModel) {
    if (windowModel != null) {
      if (e) {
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
  onSettingsChanged = __name((e) => {
    this._hasUnsavedChanges = true;
    if (AreaHideFurniWidget.AUTO_SAVE) {
      this.updateData();
    }
    this.refreshUI();
  }, "onSettingsChanged");
  windowProcedure = __name((e, t) => {
    if (!(t == null || e.type !== WindowMouseEvent.CLICK))
      switch (t.name) {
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
