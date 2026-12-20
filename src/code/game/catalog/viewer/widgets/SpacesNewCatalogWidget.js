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
  constructor(window, sessionDataManager, catalogType) {
    super(window, sessionDataManager, catalogType);
  }
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
    if (this._tabs != null)
      for (let i = 0; i < this._tabs.numSelectables; i++)
        this._tabs.getSelectableAt(i)?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectGroup);
    for (let offerGroup of this._offerGroups) for (let offer of offerGroup) offer.dispose();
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
  select(productGridItem, updateColours) {
    if (productGridItem == null) return;
    super.select(productGridItem, false);
    let offer = productGridItem.offer;
    if (offer != null) {
      this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(offer.product?.extraParam ?? ""));
      this._selectedOfferIndexes[this._selectedGroup] = this._offerGroups[this._selectedGroup].indexOf(offer);
      this.updateRoomPreview();
    }
  }
  onWidgetsInitialized = __name((event) => {
    let offerIndex = this._selectedOfferIndexes[this._selectedGroup];
    let offer = this._offerGroups[this._selectedGroup]?.[offerIndex] ?? null;
    if (offer?.gridItem != null) {
      this.select(offer.gridItem, false);
    }
  }, "onWidgetsInitialized");
  onSelectGroup = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.switchCategory(target.name);
    }
  }, "onSelectGroup");
  selectIndex(index) {
    let offer = this._offerGroups[this._selectedGroup]?.[index] ?? null;
    if (offer?.gridItem != null) {
      this.select(offer.gridItem, false);
    }
  }
  updateRoomPreview() {
    let wallpaperOffer = this._offerGroups[0]?.[this._selectedOfferIndexes[0]] ?? null;
    let floorOffer = this._offerGroups[1]?.[this._selectedOfferIndexes[1]] ?? null;
    let landscapeOffer = this._offerGroups[2]?.[this._selectedOfferIndexes[2]] ?? null;
    if (!(wallpaperOffer?.product == null || floorOffer?.product == null || landscapeOffer?.product == null)) {
      this.events?.dispatchEvent?.(
        new CatalogWidgetUpdateRoomPreviewEvent(
          floorOffer.product.extraParam,
          wallpaperOffer.product.extraParam,
          landscapeOffer.product.extraParam,
          64,
        ),
      );
    }
  }
  createOfferGroups() {
    this._offerGroups = [[], [], []];
    for (let offer of this.page?.offers ?? []) {
      if (offer.pricingModel !== "pricing_model_single" && offer.pricingModel !== "pricing_model_multi") continue;
      let product = offer.product;
      if (
        product == null ||
        (product.productType !== ProductTypeEnum.PRODUCT_TYPE_ITEM &&
          product.productType !== ProductTypeEnum.PRODUCT_TYPE_STUFF)
      )
        continue;
      let className = product.furnitureData?.className ?? "";
      let index = this._groupNames.indexOf(className);
      if (index !== -1) {
        this._offerGroups[index].push(offer);
      }
    }
    this.page?.replaceOffers([], false);
    return true;
  }
  switchCategory(category) {
    if (this.disposed || this._tabs == null) return;
    let selectableByName = this._tabs.getSelectableByName(category);
    if (selectableByName != null) {
      this._tabs.setSelected(selectableByName);
    }
    let index = this._categories.indexOf(category);
    if (index < 0) return;
    this._selectedGridItem?.deactivate();
    this._selectedGridItem = null;
    this._selectedGroup = index;
    this._itemColors = {};
    this._itemGrid?.destroyGridItems();
    let offers = this._offerGroups[this._selectedGroup] ?? [];
    this.page?.replaceOffers(offers, false);
    this.resetTimer();
    let offersToLoad = this.populateItemGrid();
    this.loadItemGridGraphics(null, offersToLoad);
    if (this._timer != null) {
      this._timer.start();
    }
    this.selectIndex(this._selectedOfferIndexes[this._selectedGroup]);
  }
};
