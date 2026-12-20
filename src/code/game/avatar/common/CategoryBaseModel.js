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
    for (let categoryData of this._categories?.getValues() ?? []) categoryData.dispose();
    this._categories = new HabboMap();
    this._view?.reset();
  }
  initCategory(categoryId) {
    if (this._categories == null || this._categories.getValue(categoryId) != null) return;
    let categoryData = this._controller?.generateDataContent(this, categoryId) ?? null;
    if (categoryData != null) {
      this._categories.add(categoryId, categoryData);
      this.updateSelectionsFromFigure(categoryId);
    }
  }
  switchCategory(categoryId = "") {
    if (!this._isInitialized) {
      this.init();
    }
    this._view?.switchCategory(categoryId);
  }
  updateSelectionsFromFigure(categoryId) {
    if (this._categories == null || this._controller?.figureData == null) return;
    let value = this._categories.getValue(categoryId) ?? null;
    if (value == null) return;
    let partSetId = this._controller.figureData.getPartSetId(categoryId);
    let colourIds = this._controller.figureData.getColourIds(categoryId) ?? [];
    value.selectPartId(partSetId);
    value.selectColorIds(colourIds);
    this._view?.showPalettes(categoryId, colourIds.length);
  }
  hasClubItemsOverLevel(clubLevel) {
    for (let categoryData of this._categories?.getValues() ?? [])
      if (categoryData.hasClubSelectionsOverLevel(clubLevel)) return true;
    return false;
  }
  hasInvalidSellableItems(inventory) {
    for (let categoryData of this._categories?.getValues() ?? [])
      if (categoryData.hasInvalidSellableItems(inventory)) return true;
    return false;
  }
  stripClubItemsOverLevel(clubLevel) {
    if (this._categories == null) return false;
    let hasChanged = false;
    for (let categoryId of this._categories.getKeys()) {
      let value = this._categories.getValue(categoryId);
      if (value == null) continue;
      let isChanged = false;
      if (value.stripClubItemsOverLevel(clubLevel)) {
        isChanged = true;
      }
      if (value.stripClubColorsOverLevel(clubLevel)) {
        isChanged = true;
      }
      if (isChanged) {
        let currentPart = value.getCurrentPart();
        if (currentPart != null && this._controller?.figureData != null) {
          this._controller.figureData.savePartData(categoryId, currentPart.id, value.getSelectedColorIds() ?? [], true);
        }
        hasChanged = true;
      }
    }
    return hasChanged;
  }
  stripInvalidSellableItems() {
    if (this._categories == null || this._controller == null) return false;
    let hasChanged = false;
    for (let categoryId of this._categories.getKeys()) {
      let value = this._categories.getValue(categoryId);
      if (value != null && value.stripInvalidSellableItems(this._controller.manager.inventory)) {
        let currentPart = value.getCurrentPart();
        if (currentPart != null && this._controller.figureData != null) {
          this._controller.figureData.savePartData(categoryId, currentPart.id, value.getSelectedColorIds() ?? [], true);
        }
        hasChanged = true;
      }
    }
    return hasChanged;
  }
  selectPart(categoryId, partIndex) {
    let value = this._categories?.getValue(categoryId) ?? null;
    if (value == null || this._controller == null) return;
    let selectedPartIndex = value.selectedPartIndex;
    value.selectPartIndex(partIndex);
    let currentPart = value.getCurrentPart();
    if (currentPart != null) {
      if (currentPart.isDisabledForWearing) {
        value.selectPartIndex(selectedPartIndex);
        this._controller.openHabboClubAdWindow();
        return;
      }
      this._view?.showPalettes(categoryId, currentPart.colorLayerCount);
      this._controller.figureData.savePartData(categoryId, currentPart.id, value.getSelectedColorIds() ?? [], true);
    }
  }
  selectColor(categoryId, colorIndex, paletteIndex) {
    let value = this._categories?.getValue(categoryId) ?? null;
    if (value == null || this._controller == null) return;
    let currentColorIndex = value.getCurrentColorIndex(paletteIndex);
    value.selectColorIndex(colorIndex, paletteIndex);
    let selectedColor = value.getSelectedColor(paletteIndex);
    if (selectedColor != null) {
      if (selectedColor.isDisabledForWearing) {
        value.selectColorIndex(currentColorIndex, paletteIndex);
        this._controller.openHabboClubAdWindow();
        return;
      }
      this._controller.figureData.savePartSetColourId(categoryId, value.getSelectedColorIds() ?? [], true);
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
  getCategoryData(categoryId) {
    if (!this._isInitialized) {
      this.init();
    }
    return this._categories?.getValue(categoryId) ?? null;
  }
};
