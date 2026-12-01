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
  onInit(e) {
    super.onInit(e);
    this._areaSelectionManager = e.roomEngine.areaSelectionManager;
  }
  onEditStart(e) {
    if (!this._areaSelectionActive) {
      this._areaSelectionActive =
        this._areaSelectionManager?.activate(this.onAreaSelected, RoomAreaHighlightType.HIGHLIGHT_BRIGHTEN) ?? false;
    }
    this._rootX = e.intParams[0];
    this._rootY = e.intParams[1];
    this._width = e.intParams[2];
    this._height = e.intParams[3];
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
  buildInputs(e, t, r) {
    let a = new TextParam(TextParam.MODE_MULTILINE);
    a.textColor = t.softTextColor;
    let s = e.createText(this.l("area_selection.info"), a);
    this._selectButton = e.createButton(this.l("area_selection.select"), this.onSelect);
    this._clearButton = e.createButton(this.l("area_selection.clear"), this.onClear);
    let o = e.createButtonRow([this._selectButton, this._clearButton]);
    let d = e.createSection(this.l("area_selection"), e.createSimpleListView(true, [s, o]));
    r.addElements(d);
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
  onAreaSelected = __name((e, t, r, a) => {
    InArea.enableButton(this._selectButtonWindow, true);
    this._rootX = e;
    this._rootY = t;
    this._width = r;
    this._height = a;
  }, "onAreaSelected");
  static enableButton(e, t) {
    if (e != null) {
      if (t) {
        e.enable();
      } else {
        e.disable();
      }
    }
  }
};
