var CategoryBaseModel = class {
  static {
    __name(this, "CategoryBaseModel");
  }
  _categories = null;
  _controller;
  _isInitialized = false;
  _view = null;
  _previewerDisposed = false;
  constructor(controller) {
    this._controller = controller;
  }
  dispose() {
    this._view?.dispose();
    this._view = null;
    this._categories = null;
    this._controller = null;
    this._previewerDisposed = true;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  init() {
    if (this._categories == null) {
      this._categories = new HabboMap();
    }
  }
  reset() {
    this._isInitialized = false;
    for (let e of this._categories?.getValues() ?? []) e.dispose();
    this._categories = new HabboMap();
    this._view?.reset();
  }
  initCategory(e) {
    if (this._categories == null || this._categories.getValue(e) != null) return;
    let t = this._controller?.generateDataContent(this, e) ?? null;
    if (t != null) {
      this._categories.add(e, t);
      this.updateSelectionsFromFigure(e);
    }
  }
  switchCategory(e = "") {
    if (!this._isInitialized) {
      this.init();
    }
    this._view?.switchCategory(e);
  }
  updateSelectionsFromFigure(e) {
    if (this._categories == null || this._controller?.figureData == null) return;
    let value = this._categories.getValue(e) ?? null;
    if (value == null) return;
    let partSetId = this._controller.figureData.getPartSetId(e);
    let colourIds = this._controller.figureData.getColourIds(e) ?? [];
    value.selectPartId(partSetId);
    value.selectColorIds(colourIds);
    this._view?.showPalettes(e, colourIds.length);
  }
  hasClubItemsOverLevel(e) {
    for (let t of this._categories?.getValues() ?? []) if (t.hasClubSelectionsOverLevel(e)) return true;
    return false;
  }
  hasInvalidSellableItems(inventory) {
    for (let t of this._categories?.getValues() ?? []) if (t.hasInvalidSellableItems(inventory)) return true;
    return false;
  }
  stripClubItemsOverLevel(e) {
    if (this._categories == null) return false;
    let t = false;
    for (let r of this._categories.getKeys()) {
      let value = this._categories.getValue(r);
      if (value == null) continue;
      let s = false;
      if (value.stripClubItemsOverLevel(e)) {
        s = true;
      }
      if (value.stripClubColorsOverLevel(e)) {
        s = true;
      }
      if (s) {
        let currentPart = value.getCurrentPart();
        if (currentPart != null && this._controller?.figureData != null) {
          this._controller.figureData.savePartData(r, currentPart.id, value.getSelectedColorIds() ?? [], true);
        }
        t = true;
      }
    }
    return t;
  }
  stripInvalidSellableItems() {
    if (this._categories == null || this._controller == null) return false;
    let e = false;
    for (let t of this._categories.getKeys()) {
      let value = this._categories.getValue(t);
      if (value != null && value.stripInvalidSellableItems(this._controller.manager.inventory)) {
        let currentPart = value.getCurrentPart();
        if (currentPart != null && this._controller.figureData != null) {
          this._controller.figureData.savePartData(t, currentPart.id, value.getSelectedColorIds() ?? [], true);
        }
        e = true;
      }
    }
    return e;
  }
  selectPart(e, t) {
    let value = this._categories?.getValue(e) ?? null;
    if (value == null || this._controller == null) return;
    let selectedPartIndex = value.selectedPartIndex;
    value.selectPartIndex(t);
    let currentPart = value.getCurrentPart();
    if (currentPart != null) {
      if (currentPart.isDisabledForWearing) {
        value.selectPartIndex(selectedPartIndex);
        this._controller.openHabboClubAdWindow();
        return;
      }
      this._view?.showPalettes(e, currentPart.colorLayerCount);
      this._controller.figureData.savePartData(e, currentPart.id, value.getSelectedColorIds() ?? [], true);
    }
  }
  selectColor(e, t, r) {
    let value = this._categories?.getValue(e) ?? null;
    if (value == null || this._controller == null) return;
    let currentColorIndex = value.getCurrentColorIndex(r);
    value.selectColorIndex(t, r);
    let selectedColor = value.getSelectedColor(r);
    if (selectedColor != null) {
      if (selectedColor.isDisabledForWearing) {
        value.selectColorIndex(currentColorIndex, r);
        this._controller.openHabboClubAdWindow();
        return;
      }
      this._controller.figureData.savePartSetColourId(e, value.getSelectedColorIds() ?? [], true);
    }
  }
  get controller() {
    if (this._controller == null) throw new Error("Avatar editor controller is not available.");
    return this._controller;
  }
  getWindowContainer() {
    if (!this._isInitialized) {
      this.init();
    }
    return this._view?.getWindowContainer() ?? null;
  }
  getCategoryData(e) {
    if (!this._isInitialized) {
      this.init();
    }
    return this._categories?.getValue(e) ?? null;
  }
};
