var CategoryBaseModel = class {
  static {
    __name(this, "CategoryBaseModel");
  }
  _categories = null;
  _controller;
  _isInitialized = false;
  _view = null;
  _previewerDisposed = false;
  constructor(e) {
    this._controller = e;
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
    let t = this._categories.getValue(e) ?? null;
    if (t == null) return;
    let r = this._controller.figureData.getPartSetId(e);
    let a = this._controller.figureData.getColourIds(e) ?? [];
    t.selectPartId(r);
    t.selectColorIds(a);
    this._view?.showPalettes(e, a.length);
  }
  hasClubItemsOverLevel(e) {
    for (let t of this._categories?.getValues() ?? []) if (t.hasClubSelectionsOverLevel(e)) return true;
    return false;
  }
  hasInvalidSellableItems(e) {
    for (let t of this._categories?.getValues() ?? []) if (t.hasInvalidSellableItems(e)) return true;
    return false;
  }
  stripClubItemsOverLevel(e) {
    if (this._categories == null) return false;
    let t = false;
    for (let r of this._categories.getKeys()) {
      let a = this._categories.getValue(r);
      if (a == null) continue;
      let s = false;
      if (a.stripClubItemsOverLevel(e)) {
        s = true;
      }
      if (a.stripClubColorsOverLevel(e)) {
        s = true;
      }
      if (s) {
        let o = a.getCurrentPart();
        if (o != null && this._controller?.figureData != null) {
          this._controller.figureData.savePartData(r, o.id, a.getSelectedColorIds() ?? [], true);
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
      let r = this._categories.getValue(t);
      if (r != null && r.stripInvalidSellableItems(this._controller.manager.inventory)) {
        let a = r.getCurrentPart();
        if (a != null && this._controller.figureData != null) {
          this._controller.figureData.savePartData(t, a.id, r.getSelectedColorIds() ?? [], true);
        }
        e = true;
      }
    }
    return e;
  }
  selectPart(e, t) {
    let r = this._categories?.getValue(e) ?? null;
    if (r == null || this._controller == null) return;
    let a = r.selectedPartIndex;
    r.selectPartIndex(t);
    let s = r.getCurrentPart();
    if (s != null) {
      if (s.isDisabledForWearing) {
        r.selectPartIndex(a);
        this._controller.openHabboClubAdWindow();
        return;
      }
      this._view?.showPalettes(e, s.colorLayerCount);
      this._controller.figureData.savePartData(e, s.id, r.getSelectedColorIds() ?? [], true);
    }
  }
  selectColor(e, t, r) {
    let a = this._categories?.getValue(e) ?? null;
    if (a == null || this._controller == null) return;
    let s = a.getCurrentColorIndex(r);
    a.selectColorIndex(t, r);
    let o = a.getSelectedColor(r);
    if (o != null) {
      if (o.isDisabledForWearing) {
        a.selectColorIndex(s, r);
        this._controller.openHabboClubAdWindow();
        return;
      }
      this._controller.figureData.savePartSetColourId(e, a.getSelectedColorIds() ?? [], true);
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
