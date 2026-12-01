var CollectionsNavigationNodeRenderer = class {
  constructor(e, t) {
    this._collectionsWidget = e;
    this._nftCollection = t;
    this.createWindow();
  }
  static {
    __name(this, "CollectionsNavigationNodeRenderer");
  }
  _window = null;
  _active = false;
  _itemNormalColor = 0;
  _itemSelectedEtchingColor = 0;
  _hovered = false;
  get nftCollection() {
    return this._nftCollection;
  }
  get window() {
    return this._window;
  }
  get disposed() {
    return this._window == null;
  }
  activate() {
    this._active = true;
    this.updateLook();
  }
  deactivate() {
    this._active = false;
    this.updateLook();
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
  }
  createWindow() {
    this._window = this._collectionsWidget.navigationItemTemplate?.clone();
    let e = this._window?.findChildByTag("ITEM_TITLE");
    if (e != null) {
      e.caption = this._collectionsWidget.controller.localizationManager.getLocalization(
        `collectibles.set.${this._nftCollection.collectionId}`,
        this._nftCollection.collectionName,
      );
      this._itemNormalColor = e.textColor;
      this._itemSelectedEtchingColor = e.etchingColor;
    }
    let t = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (t != null) {
      t.visible = false;
    }
    this.setProgressLook(false);
    this._window?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._window?.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._window?.addEventListener(WindowMouseEvent.OUT, this.onOut);
  }
  setProgressLook(e = false) {
    let t = this._nftCollection.collectedItemCount;
    let r = this._nftCollection.totalItemCount;
    if (this.progressContainer != null) {
      this.progressContainer.visible = t > 0 && e;
    }
    if (this.progressColorHint != null) {
      this.progressColorHint.visible = t > 0;
    }
    if (t <= 0) return;
    let a = CollectionProgressColorUtil.getColor(t, r);
    if (this.progressColorHint != null) {
      this.progressColorHint.color = (a | 4278190080) >>> 0;
    }
    if (e) {
      let s = Math.floor((this._nftCollection.collectedItemCount * 100) / this._nftCollection.totalItemCount);
      if (this.progressColor != null) {
        this.progressColor.color = a;
      }
      if (this.progressText != null) {
        this.progressText.caption = `${s}%`;
      }
    }
  }
  onOut = __name((e) => {
    this._hovered = false;
    this.updateLook();
  }, "onOut");
  onOver = __name((e) => {
    this._hovered = true;
    this.updateLook();
  }, "onOver");
  updateLook() {
    if (this._active || this._hovered) {
      this.setActiveLook();
    } else {
      this.setInactiveLook();
    }
    this.setProgressLook(this._hovered);
  }
  setInactiveLook() {
    let e = this._window?.findChildByTag("SELECTION_COLOR");
    if (e != null) {
      e.textColor = this._itemNormalColor;
      e.etchingColor = 0;
    }
    let t = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (t != null) {
      t.visible = false;
    }
  }
  setActiveLook() {
    let e = this._window?.findChildByTag("SELECTION_COLOR");
    if (e != null) {
      e.textColor = 4294967295;
      e.etchingColor = this._itemSelectedEtchingColor;
    }
    let t = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (t != null) {
      t.visible = true;
    }
  }
  get progressContainer() {
    return this._window?.findChildByName("progress_container");
  }
  get progressColor() {
    return this.progressContainer?.getChildByName("progress_color");
  }
  get progressText() {
    return this.progressContainer?.getChildByName("progress_text");
  }
  get progressColorHint() {
    return this._window?.findChildByName("progress_color_hint");
  }
  onButtonClicked = __name((e) => {
    this._collectionsWidget.activateCollection(this);
  }, "onButtonClicked");
};
