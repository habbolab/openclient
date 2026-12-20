var ScrollableItemListWindow = class extends WindowController {
  static {
    __name(this, "ScrollableItemListWindow");
  }
  _itemListWindow = null;
  _scrollBarWindow = null;
  _pendingProperties = null;
  _autoHideScrollBar = true;
  scrollBarEventProc = __name((event) => this.handleScrollBarEvent(event), "scrollBarEventProc");
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this.applyPendingProperties();
    this.connectScrollBar();
  }
  dispose() {
    if (this._scrollBarWindow != null) {
      this._scrollBarWindow.removeEventListener(WindowEvent.WINDOW_EVENT_ENABLED, this.scrollBarEventProc);
      this._scrollBarWindow.removeEventListener(WindowEvent.WINDOW_EVENT_DISABLED, this.scrollBarEventProc);
      this._scrollBarWindow = null;
    }
    if (this._itemListWindow != null) {
      this._itemListWindow = null;
    }
    super.dispose();
  }
  get _itemList() {
    return this.resolveItemList();
  }
  scrollWithWheel(e, t = false) {
    return this._itemList.scrollWithWheel(e, t);
  }
  get scrollableWindow() {
    return this._itemList;
  }
  get _scrollBar() {
    return this.resolveScrollBar();
  }
  handleScrollBarEvent(event) {
    if (event.type === WindowEvent.WINDOW_EVENT_ENABLED) {
      this.showScrollBar();
    } else {
      if (event.type === WindowEvent.WINDOW_EVENT_DISABLED && this._autoHideScrollBar) {
        this.hideScrollBar();
      }
    }
  }
  hideScrollBar() {
    if (this._scrollBar.visible) {
      this._scrollBar.visible = false;
      this._itemList.width = this._modelWidth;
    }
  }
  showScrollBar() {
    if (!this._scrollBar.visible) {
      this._scrollBar.visible = true;
      this._itemList.width = this._modelWidth - this._scrollBar.width;
    }
  }
  updateScrollBarVisibility(e = false) {
    if (this._autoHideScrollBar) {
      if (this._scrollBar.testStateFlag(WindowState.WINDOW_STATE_DISABLED) && this._scrollBar.visible) {
        this.hideScrollBar();
      }
    } else {
      if (e || this._scrollBar.visible) {
        this.showScrollBar();
      }
    }
  }
  get isScrollBarVisible() {
    return this._scrollBar.visible;
  }
  isConstructionReady() {
    return this.resolveItemList() !== null && this.resolveScrollBar() !== null;
  }
  set autoHideScrollBar(autoHideScrollBar) {
    this._autoHideScrollBar = autoHideScrollBar;
    this.updateScrollBarVisibility(true);
  }
  get autoHideScrollBar() {
    return this._autoHideScrollBar;
  }
  get iterator() {
    return this.isConstructionReady() ? this._itemList.iterator : null;
  }
  get scrollH() {
    return this._itemList.scrollH;
  }
  get scrollV() {
    return this._itemList.scrollV;
  }
  set scrollH(e) {
    this._itemList.scrollH = e;
  }
  set scrollV(e) {
    this._itemList.scrollV = e;
  }
  get maxScrollH() {
    return this._itemList.maxScrollH;
  }
  get maxScrollV() {
    return this._itemList.maxScrollV;
  }
  get visibleRegion() {
    return this._itemList.visibleRegion;
  }
  get scrollableRegion() {
    return this._itemList.scrollableRegion;
  }
  get spacing() {
    return this._itemList.spacing;
  }
  set spacing(e) {
    this._itemList.spacing = e;
  }
  get scaleToFitItems() {
    return this._itemList.scaleToFitItems;
  }
  set scaleToFitItems(e) {
    this._itemList.scaleToFitItems = e;
  }
  get autoArrangeItems() {
    return this._itemList.autoArrangeItems;
  }
  set autoArrangeItems(e) {
    this._itemList.autoArrangeItems = e;
  }
  set resizeOnItemUpdate(e) {
    this._itemList.resizeOnItemUpdate = e;
  }
  get resizeOnItemUpdate() {
    return this._itemList.resizeOnItemUpdate;
  }
  get numListItems() {
    return this._itemList.numListItems;
  }
  get firstListItem() {
    return this._itemList.firstListItem;
  }
  get lastListItem() {
    return this._itemList.lastListItem;
  }
  addListItem(windowModel) {
    return this._itemList.addListItem(windowModel);
  }
  addListItemAt(windowModel, t) {
    return this._itemList.addListItemAt(windowModel, t);
  }
  getListItemAt(e) {
    return this._itemList.getListItemAt(e);
  }
  getListItemByID(e) {
    return this._itemList.getListItemByID(e);
  }
  getListItemByName(e) {
    return this._itemList.getListItemByName(e);
  }
  getListItemByTag(e) {
    return this._itemList.getListItemByTag(e);
  }
  getListItemIndex(windowModel) {
    return this._itemList.getListItemIndex(windowModel);
  }
  removeListItem(windowModel) {
    return this._itemList.removeListItem(windowModel);
  }
  removeListItemAt(e) {
    return this._itemList.removeListItemAt(e);
  }
  setListItemIndex(windowModel, t) {
    this._itemList.setListItemIndex(windowModel, t);
  }
  swapListItems(e, t) {
    this._itemList.swapListItems(e, t);
  }
  swapListItemsAt(e, t) {
    this._itemList.swapListItemsAt(e, t);
  }
  groupListItemsWithID(e, t, r = 0) {
    return this._itemList.groupListItemsWithID(e, t, r);
  }
  groupListItemsWithTag(e, t, r = 0) {
    return this._itemList.groupListItemsWithTag(e, t, r);
  }
  removeListItems() {
    this._itemList.removeListItems();
  }
  destroyListItems() {
    this._itemList.destroyListItems();
  }
  arrangeListItems() {
    this._itemList.arrangeListItems();
  }
  stopDragging() {
    this._itemList.stopDragging();
  }
  get disableAutodrag() {
    return this._itemList.disableAutodrag;
  }
  set disableAutodrag(e) {
    this._itemList.disableAutodrag = e;
  }
  get isPartOfGridWindow() {
    return this._itemList.isPartOfGridWindow;
  }
  set isPartOfGridWindow(e) {
    this._itemList.isPartOfGridWindow = e;
  }
  get properties() {
    let e = Array.isArray(super.properties) ? super.properties : [];
    e.push(this.createProperty(PropertyKeys.ITEM_SPACING, this.spacing));
    e.push(this.createProperty(PropertyKeys.AUTO_ARRANGE_ITEMS, this.autoArrangeItems));
    e.push(this.createProperty(PropertyKeys.SCALE_TO_FIT_ITEMS, this.scaleToFitItems));
    e.push(this.createProperty(PropertyKeys.RESIZE_ON_ITEM_UPDATE, this.resizeOnItemUpdate));
    e.push(this.createProperty(PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE, this.inverseResizeOnItemUpdate));
    e.push(this.createProperty(PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL, this.allowShiftScrollHorizontal));
    return e;
  }
  set properties(e) {
    if (!Array.isArray(e)) {
      super.properties = e;
      return;
    }
    if (!this.isConstructionReady()) {
      this._pendingProperties = e.slice();
      super.properties = e;
      return;
    }
    for (let t of e)
      switch (t.key) {
        case PropertyKeys.ITEM_SPACING:
          this.spacing = t.value;
          break;
        case PropertyKeys.SCALE_TO_FIT_ITEMS:
          this.scaleToFitItems = t.value;
          break;
        case PropertyKeys.RESIZE_ON_ITEM_UPDATE:
          this.resizeOnItemUpdate = t.value;
          break;
        case PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE:
          this.inverseResizeOnItemUpdate = t.value;
          break;
        case PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL:
          this.allowShiftScrollHorizontal = t.value;
          break;
        case PropertyKeys.AUTO_ARRANGE_ITEMS:
          this.autoArrangeItems = t.value;
          break;
      }
    super.properties = e;
  }
  applyPendingProperties() {
    if (this._pendingProperties === null || !this.isConstructionReady()) return;
    let pendingProperties = this._pendingProperties;
    this._pendingProperties = null;
    if (Array.isArray(pendingProperties)) {
      this.properties = pendingProperties;
    }
  }
  resolveItemList() {
    if (this._itemListWindow == null) {
      let childByTag = this.findChildByTag("_ITEMLIST");
      if (isItemListWindowForScrollableList(childByTag)) {
        this._itemListWindow = childByTag;
        this.applyPendingProperties();
        this.connectScrollBar();
      }
    }
    return this._itemListWindow ?? null;
  }
  resolveScrollBar() {
    if (this._scrollBarWindow == null) {
      let childByTag = this.findChildByTag("_SCROLLBAR");
      if (isScrollbarWindowForItemList(childByTag)) {
        this._scrollBarWindow = childByTag;
        this._scrollBarWindow.addEventListener(WindowEvent.WINDOW_EVENT_ENABLED, this.scrollBarEventProc);
        this._scrollBarWindow.addEventListener(WindowEvent.WINDOW_EVENT_DISABLED, this.scrollBarEventProc);
        this.applyPendingProperties();
        this.connectScrollBar();
      }
    }
    return this._scrollBarWindow ?? null;
  }
  connectScrollBar() {
    let e = this.resolveItemList();
    let t = this.resolveScrollBar();
    if (!(e == null || t == null)) {
      t.scrollable = e;
      if (t.testStateFlag(WindowState.WINDOW_STATE_DISABLED) && this._autoHideScrollBar) {
        this.hideScrollBar();
      }
    }
  }
  get inverseResizeOnItemUpdate() {
    return this._itemList.inverseResizeOnItemUpdate;
  }
  set inverseResizeOnItemUpdate(e) {
    this._itemList.inverseResizeOnItemUpdate = e;
  }
  get allowShiftScrollHorizontal() {
    return this._itemList.allowShiftScrollHorizontal;
  }
  set allowShiftScrollHorizontal(e) {
    this._itemList.allowShiftScrollHorizontal = e;
  }
  get disableMouseWheel() {
    return this._itemList.disableMouseWheel;
  }
  set disableMouseWheel(e) {
    this._itemList.disableMouseWheel = e;
  }
};
