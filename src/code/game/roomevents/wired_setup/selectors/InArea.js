var InArea = class InArea extends DefaultSelectorType {
  static {
    __name(this, "InArea");
  }
  _areaSelectionManager = null;
  _rootX = 0;
  _rootY = 0;
  _width = 0;
  _height = 0;
  _areaSelectionActive = false;
  _selectButton = null;
  _clearButton = null;
  _selectButtonWindow = null;
  _clearButtonWindow = null;
  onInit(userDefinedRoomEvents) {
    super.onInit(userDefinedRoomEvents);
    this._areaSelectionManager = userDefinedRoomEvents.roomEngine.areaSelectionManager;
  }
  onEditStart(triggerable) {
    if (!this._areaSelectionActive) {
      this._areaSelectionActive =
        this._areaSelectionManager?.activate(this.onAreaSelected, RoomAreaHighlightType.HIGHLIGHT_BRIGHTEN) ?? false;
    }
    this._rootX = triggerable.intParams[0];
    this._rootY = triggerable.intParams[1];
    this._width = triggerable.intParams[2];
    this._height = triggerable.intParams[3];
    if (this._areaSelectionActive) {
      this._areaSelectionManager.setHighlight(this._rootX, this._rootY, this._width, this._height);
      InArea.enableButton(this._selectButtonWindow, true);
      InArea.enableButton(this._clearButtonWindow, true);
    } else {
      InArea.enableButton(this._selectButtonWindow, false);
      InArea.enableButton(this._clearButtonWindow, false);
    }
  }
  onEditEnd() {
    super.onEditEnd();
    if (this._areaSelectionActive) {
      this._areaSelectionManager?.deactivate();
      this._areaSelectionActive = false;
    }
  }
  readIntParamsFromForm() {
    return [this._rootX, this._rootY, this._width, this._height];
  }
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.softTextColor;
    let text = presetManager.createText(this.l("area_selection.info"), textParam);
    this._selectButton = presetManager.createButton(this.l("area_selection.select"), this.onSelect);
    this._clearButton = presetManager.createButton(this.l("area_selection.clear"), this.onClear);
    let buttonRow = presetManager.createButtonRow([this._selectButton, this._clearButton]);
    let section = presetManager.createSection(
      this.l("area_selection"),
      presetManager.createSimpleListView(true, [text, buttonRow]),
    );
    wiredUIBuilder.addElements(section);
    this._selectButtonWindow = this._selectButton.window;
    this._clearButtonWindow = this._clearButton.window;
  }
  onSelect = __name(() => {
    InArea.enableButton(this._selectButtonWindow, false);
    this._areaSelectionManager?.startSelecting();
  }, "onSelect");
  onClear = __name(() => {
    this._areaSelectionManager?.clearHighlight();
  }, "onClear");
  onAreaSelected = __name((rootX, rootY, width, height) => {
    InArea.enableButton(this._selectButtonWindow, true);
    this._rootX = rootX;
    this._rootY = rootY;
    this._width = width;
    this._height = height;
  }, "onAreaSelected");
  static enableButton(unknownICoreWindowComponents4, enabled) {
    if (unknownICoreWindowComponents4 != null) {
      if (enabled) {
        unknownICoreWindowComponents4.enable();
      } else {
        unknownICoreWindowComponents4.disable();
      }
    }
  }
};
