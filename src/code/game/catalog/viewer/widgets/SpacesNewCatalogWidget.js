var SpacesNewCatalogWidget = class extends ItemGridCatalogWidget {
  static {
    __name(this, "SpacesNewCatalogWidget");
  }
  _groupNames = ["wallpaper", "floor", "landscape"];
  _offerGroups = [[], [], []];
  _selectedGroup = 0;
  _selectedOfferIndexes = [0, 0, 0];
  _tabs = null;
  _categories = ["group.walls", "group.floors", "group.views"];
  constructor(e, t, r) {
    super(e, t, r);
  }
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
    if (this._tabs != null)
      for (let e = 0; e < this._tabs.numSelectables; e++)
        this._tabs.getSelectableAt(e)?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectGroup);
    for (let e of this._offerGroups) for (let t of e) t.dispose();
    this._offerGroups = [];
    this._tabs = null;
    super.dispose();
  }
  init() {
    this.createOfferGroups();
    if (!super.init()) return false;
    this.events?.addEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
    this._tabs = this.window?.findChildByName("groups");
    if (this._tabs != null)
      for (let e = 0; e < this._tabs.numSelectables; e++)
        this._tabs.getSelectableAt(e)?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectGroup);
    this.switchCategory(this._categories[this._selectedGroup]);
    this.updateRoomPreview();
    return true;
  }
  select(e, t) {
    if (e == null) return;
    super.select(e, false);
    let r = e.offer;
    if (r != null) {
      this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(r.product?.extraParam ?? ""));
      this._selectedOfferIndexes[this._selectedGroup] = this._offerGroups[this._selectedGroup].indexOf(r);
      this.updateRoomPreview();
    }
  }
  onWidgetsInitialized = __name((e) => {
    let t = this._selectedOfferIndexes[this._selectedGroup];
    let r = this._offerGroups[this._selectedGroup]?.[t] ?? null;
    if (r?.gridItem != null) {
      this.select(r.gridItem, false);
    }
  }, "onWidgetsInitialized");
  onSelectGroup = __name((e) => {
    let t = e.target;
    if (t != null) {
      this.switchCategory(t.name);
    }
  }, "onSelectGroup");
  selectIndex(e) {
    let t = this._offerGroups[this._selectedGroup]?.[e] ?? null;
    if (t?.gridItem != null) {
      this.select(t.gridItem, false);
    }
  }
  updateRoomPreview() {
    let e = this._offerGroups[0]?.[this._selectedOfferIndexes[0]] ?? null;
    let t = this._offerGroups[1]?.[this._selectedOfferIndexes[1]] ?? null;
    let r = this._offerGroups[2]?.[this._selectedOfferIndexes[2]] ?? null;
    if (!(e?.product == null || t?.product == null || r?.product == null)) {
      this.events?.dispatchEvent?.(
        new CatalogWidgetUpdateRoomPreviewEvent(t.product.extraParam, e.product.extraParam, r.product.extraParam, 64),
      );
    }
  }
  createOfferGroups() {
    this._offerGroups = [[], [], []];
    for (let e of this.page?.offers ?? []) {
      if (e.pricingModel !== "pricing_model_single" && e.pricingModel !== "pricing_model_multi") continue;
      let t = e.product;
      if (
        t == null ||
        (t.productType !== ProductTypeEnum.PRODUCT_TYPE_ITEM && t.productType !== ProductTypeEnum.PRODUCT_TYPE_STUFF)
      )
        continue;
      let r = t.furnitureData?.className ?? "";
      let a = this._groupNames.indexOf(r);
      if (a !== -1) {
        this._offerGroups[a].push(e);
      }
    }
    this.page?.replaceOffers([], false);
    return true;
  }
  switchCategory(e) {
    if (this.disposed || this._tabs == null) return;
    let t = this._tabs.getSelectableByName(e);
    if (t != null) {
      this._tabs.setSelected(t);
    }
    let r = this._categories.indexOf(e);
    if (r < 0) return;
    this._selectedGridItem?.deactivate();
    this._selectedGridItem = null;
    this._selectedGroup = r;
    this._itemColors = {};
    this._itemGrid?.destroyGridItems();
    let a = this._offerGroups[this._selectedGroup] ?? [];
    this.page?.replaceOffers(a, false);
    this.resetTimer();
    let s = this.populateItemGrid();
    this.loadItemGridGraphics(null, s);
    if (this._timer != null) {
      this._timer.start();
    }
    this.selectIndex(this._selectedOfferIndexes[this._selectedGroup]);
  }
};
