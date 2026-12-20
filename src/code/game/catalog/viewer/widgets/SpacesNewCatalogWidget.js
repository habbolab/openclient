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
  constructor(e, sessionDataManager, r) {
    super(e, sessionDataManager, r);
  }
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
    if (this._tabs != null)
      for (let i = 0; i < this._tabs.numSelectables; i++)
        this._tabs.getSelectableAt(i)?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectGroup);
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
      for (let i = 0; i < this._tabs.numSelectables; i++)
        this._tabs.getSelectableAt(i)?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectGroup);
    this.switchCategory(this._categories[this._selectedGroup]);
    this.updateRoomPreview();
    return true;
  }
  select(productGridItem, t) {
    if (productGridItem == null) return;
    super.select(productGridItem, false);
    let offer = productGridItem.offer;
    if (offer != null) {
      this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(offer.product?.extraParam ?? ""));
      this._selectedOfferIndexes[this._selectedGroup] = this._offerGroups[this._selectedGroup].indexOf(offer);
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
    let target = e.target;
    if (target != null) {
      this.switchCategory(target.name);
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
      let product = e.product;
      if (
        product == null ||
        (product.productType !== ProductTypeEnum.PRODUCT_TYPE_ITEM &&
          product.productType !== ProductTypeEnum.PRODUCT_TYPE_STUFF)
      )
        continue;
      let className = product.furnitureData?.className ?? "";
      let index = this._groupNames.indexOf(className);
      if (index !== -1) {
        this._offerGroups[index].push(e);
      }
    }
    this.page?.replaceOffers([], false);
    return true;
  }
  switchCategory(e) {
    if (this.disposed || this._tabs == null) return;
    let selectableByName = this._tabs.getSelectableByName(e);
    if (selectableByName != null) {
      this._tabs.setSelected(selectableByName);
    }
    let index = this._categories.indexOf(e);
    if (index < 0) return;
    this._selectedGridItem?.deactivate();
    this._selectedGridItem = null;
    this._selectedGroup = index;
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
