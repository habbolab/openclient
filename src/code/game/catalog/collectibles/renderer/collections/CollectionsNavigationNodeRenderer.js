var CollectionsNavigationNodeRenderer = class {
  constructor(collectionsWidget, nftCollection) {
    this._collectionsWidget = collectionsWidget;
    this._nftCollection = nftCollection;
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
    let itemTitle = this._window?.findChildByTag("ITEM_TITLE");
    if (itemTitle != null) {
      itemTitle.caption = this._collectionsWidget.controller.localizationManager.getLocalization(
        `collectibles.set.${this._nftCollection.collectionId}`,
        this._nftCollection.collectionName,
      );
      this._itemNormalColor = itemTitle.textColor;
      this._itemSelectedEtchingColor = itemTitle.etchingColor;
    }
    let selectionHilight = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (selectionHilight != null) {
      selectionHilight.visible = false;
    }
    this.setProgressLook(false);
    this._window?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._window?.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._window?.addEventListener(WindowMouseEvent.OUT, this.onOut);
  }
  setProgressLook(showProgress = false) {
    let collectedItemCount = this._nftCollection.collectedItemCount;
    let totalItemCount = this._nftCollection.totalItemCount;
    if (this.progressContainer != null) {
      this.progressContainer.visible = collectedItemCount > 0 && showProgress;
    }
    if (this.progressColorHint != null) {
      this.progressColorHint.visible = collectedItemCount > 0;
    }
    if (collectedItemCount <= 0) return;
    let color = CollectionProgressColorUtil.getColor(collectedItemCount, totalItemCount);
    if (this.progressColorHint != null) {
      this.progressColorHint.color = (color | 4278190080) >>> 0;
    }
    if (showProgress) {
      let progressPercent = Math.floor(
        (this._nftCollection.collectedItemCount * 100) / this._nftCollection.totalItemCount,
      );
      if (this.progressColor != null) {
        this.progressColor.color = color;
      }
      if (this.progressText != null) {
        this.progressText.caption = `${progressPercent}%`;
      }
    }
  }
  onOut = __name((event) => {
    this._hovered = false;
    this.updateLook();
  }, "onOut");
  onOver = __name((event) => {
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
    let selectionColor = this._window?.findChildByTag("SELECTION_COLOR");
    if (selectionColor != null) {
      selectionColor.textColor = this._itemNormalColor;
      selectionColor.etchingColor = 0;
    }
    let selectionHilight = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (selectionHilight != null) {
      selectionHilight.visible = false;
    }
  }
  setActiveLook() {
    let selectionColor = this._window?.findChildByTag("SELECTION_COLOR");
    if (selectionColor != null) {
      selectionColor.textColor = 4294967295;
      selectionColor.etchingColor = this._itemSelectedEtchingColor;
    }
    let selectionHilight = this._window?.findChildByTag("SELECTION_HILIGHT");
    if (selectionHilight != null) {
      selectionHilight.visible = true;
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
  onButtonClicked = __name((event) => {
    this._collectionsWidget.activateCollection(this);
  }, "onButtonClicked");
};
