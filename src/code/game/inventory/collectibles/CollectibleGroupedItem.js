var CollectibleGroupedItem = class CollectibleGroupedItem {
  constructor(tradeNftItem, t, model) {
    this._model = model;
    this._renderableItem = new RenderableTradeNftItem(tradeNftItem);
    for (let o of t) this._assetIdLocks.set(o, false);
    let content = this._model?.controller.assets.getAssetByName("inventory_thumb_nft_xml")?.content;
    if (content != null) {
      this._window = this._model?.controller.windowManager.buildFromXML(content);
      if (this._window != null) {
        this._window.procedure = (...o) => this.itemEventProc(o[0], o[1]);
        this._bGCOLOR = this._window.findChildByTag("BG_COLOR");
      }
    }
    this._name = this._model?.controller.catalog.collectorHub.getProductName(this._renderableItem) ?? "";
    this.unlockedAssetCountChanged();
  }
  static {
    __name(this, "CollectibleGroupedItem");
  }
  static THUMB_COLOR_NORMAL = 13421772;
  static THUMB_COLOR_UNSEEN = 10275685;
  static THUMB_BLEND_ITEMS_AVAILABLE = 1;
  static THUMB_BLEND_ITEMS_NOT_AVAILABLE = 0.2;
  _isInitialized = false;
  _renderableItem;
  _assetIdLocks = new Map();
  _isSelected = false;
  _window = null;
  _bGCOLOR = null;
  _isUnseen = false;
  _name;
  get name() {
    return this._name;
  }
  get isInitialized() {
    return this._isInitialized;
  }
  get item() {
    return this._renderableItem.item;
  }
  get assetIds() {
    return Array.from(this._assetIdLocks.keys());
  }
  get amount() {
    return this._assetIdLocks.size;
  }
  get isSelected() {
    return this._isSelected;
  }
  get window() {
    return this._window;
  }
  get renderableItem() {
    return this._renderableItem;
  }
  initializeImage() {
    let widget = this.nftIconWidget?.widget;
    if (widget != null) {
      widget.productInfo = this._renderableItem;
      this._isInitialized = true;
    }
  }
  addAssetId(e) {
    this._assetIdLocks.set(e, false);
    this.unlockedAssetCountChanged();
  }
  pop(e) {
    let t = [];
    for (let [r, a] of this._assetIdLocks) if ((a || t.push(r), t.length >= e)) break;
    return t;
  }
  removeAssetId(e) {
    let t = this._assetIdLocks.delete(e);
    if (t) {
      this.unlockedAssetCountChanged();
    }
    return t;
  }
  hasAsset(e, t = false) {
    return this._assetIdLocks.has(e) ? this._assetIdLocks.get(e) === t : false;
  }
  lockAsset(e, t = false) {
    if (!this._assetIdLocks.has(e)) return false;
    let r = this._assetIdLocks.get(e) === true;
    return r && t
      ? (this._assetIdLocks.set(e, false), this.unlockedAssetCountChanged(), true)
      : !r && !t
        ? (this._assetIdLocks.set(e, true), this.unlockedAssetCountChanged(), true)
        : false;
  }
  unlockAll() {
    let e = false;
    for (let [t, r] of this._assetIdLocks)
      if (r) {
        this._assetIdLocks.set(t, false);
        e = true;
      }
    if (e) {
      this.unlockedAssetCountChanged();
    }
  }
  dispose() {
    if (this._isSelected) {
      this._model?.setSelected(null);
    }
    this._window?.dispose();
    this._window = null;
  }
  set isSelected(isSelected) {
    this._isSelected = isSelected;
    if (this._bGCOLOR == null || this._window == null) return;
    this._bGCOLOR.color = this._isUnseen
      ? CollectibleGroupedItem.THUMB_COLOR_UNSEEN
      : CollectibleGroupedItem.THUMB_COLOR_NORMAL;
    let childByName = this._window.findChildByName("outline");
    if (childByName != null) {
      childByName.visible = isSelected;
    }
  }
  set isUnseen(isUnseen) {
    if (this._isUnseen !== isUnseen) {
      this._isUnseen = isUnseen;
      this.isSelected = this._isSelected;
    }
  }
  removeIntervalProcedure() {
    if (this._window != null) {
      this._window.procedure = null;
    }
  }
  get unlockedAssetCount() {
    let e = 0;
    for (let t of this._assetIdLocks.values())
      if (!t) {
        e++;
      }
    return e;
  }
  unlockedAssetCountChanged() {
    let unlockedAssetCount = this.unlockedAssetCount;
    if (this.numberContainer != null) {
      this.numberContainer.visible = unlockedAssetCount > 1;
    }
    if (this.numberText != null) {
      this.numberText.caption = String(unlockedAssetCount);
    }
    let widget = this.nftIconWidget?.widget;
    if (widget != null) {
      widget.blend =
        unlockedAssetCount === 0
          ? CollectibleGroupedItem.THUMB_BLEND_ITEMS_NOT_AVAILABLE
          : CollectibleGroupedItem.THUMB_BLEND_ITEMS_AVAILABLE;
    }
  }
  itemEventProc(windowEvent, windowModel) {
    switch (windowEvent?.type) {
      case WindowMouseEvent.CLICK:
        this._model?.setSelected(this);
        break;
      case WindowMouseEvent.DOUBLE_CLICK:
        this._model?.requestAddTrading(this, 1);
        break;
    }
  }
  get nftIconWidget() {
    return this._window?.findChildByName("nft_icon");
  }
  get numberContainer() {
    return this._window?.findChildByName("number_container");
  }
  get numberText() {
    return this._window?.findChildByName("number");
  }
};
