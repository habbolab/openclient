var ScrollableItemGridWindow = class extends WindowController {
  static {
    __name(this, "ScrollableItemGridWindow");
  }
  _itemGridWindow = null;
  _scrollBarWindow = null;
  _autoHideScrollBar = true;
  scrollBarEventProc = __name((event) => this.handleScrollBarEvent(event), "scrollBarEventProc");
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this._scrollBar.scrollable = this._itemGrid;
    if (this._scrollBar.testStateFlag(WindowState.WINDOW_STATE_DISABLED) && this._autoHideScrollBar) {
      this.hideScrollBar();
    }
  }
  get properties() {
    let properties = super.properties;
    properties.push(this.createProperty(PropertyKeys.ITEM_SPACING, this.spacing));
    properties.push(this.createProperty(PropertyKeys.AUTO_ARRANGE_ITEMS, this.autoArrangeItems));
    properties.push(this.createProperty(PropertyKeys.SCALE_TO_FIT_ITEMS, this.scaleToFitItems));
    properties.push(this.createProperty(PropertyKeys.RESIZE_ON_ITEM_UPDATE, this.resizeOnItemUpdate));
    properties.push(this.createProperty(PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL, this.allowShiftScrollHorizontal));
    return properties;
  }
  set properties(e) {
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
        case PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL:
          this.allowShiftScrollHorizontal = t.value;
          break;
        case PropertyKeys.AUTO_ARRANGE_ITEMS:
          this.autoArrangeItems = t.value;
          break;
      }
    super.properties = e;
  }
  get autoHideScrollBar() {
    return this._autoHideScrollBar;
  }
  set autoHideScrollBar(autoHideScrollBar) {
    this._autoHideScrollBar = autoHideScrollBar;
    this.updateScrollBarVisibility();
  }
  get iterator() {
    return this.isConstructionReady() ? this._itemGrid.iterator : null;
  }
  get scrollH() {
    return this._itemGrid.scrollH;
  }
  set scrollH(e) {
    this._itemGrid.scrollH = e;
  }
  get scrollV() {
    return this._itemGrid.scrollV;
  }
  set scrollV(e) {
    this._itemGrid.scrollV = e;
  }
  get maxScrollH() {
    return this._itemGrid.maxScrollH;
  }
  get maxScrollV() {
    return this._itemGrid.maxScrollV;
  }
  get visibleRegion() {
    return this._itemGrid.visibleRegion;
  }
  get scrollableRegion() {
    return this._itemGrid.scrollableRegion;
  }
  get autoArrangeItems() {
    return this._itemGrid.autoArrangeItems;
  }
  set autoArrangeItems(e) {
    this._itemGrid.autoArrangeItems = e;
  }
  get numColumns() {
    return this._itemGrid.numColumns;
  }
  get numRows() {
    return this._itemGrid.numRows;
  }
  get numGridItems() {
    return this._itemGrid.numGridItems;
  }
  get shouldRebuildGridOnResize() {
    return this._itemGrid.shouldRebuildGridOnResize;
  }
  set shouldRebuildGridOnResize(e) {
    this._itemGrid.shouldRebuildGridOnResize = e;
  }
  get spacing() {
    return this._itemGrid.spacing;
  }
  set spacing(e) {
    this._itemGrid.spacing = e;
  }
  set verticalSpacing(e) {
    this._itemGrid.verticalSpacing = e;
  }
  get scaleToFitItems() {
    return this._itemGrid.scaleToFitItems;
  }
  set scaleToFitItems(e) {
    this._itemGrid.scaleToFitItems = e;
  }
  get resizeOnItemUpdate() {
    return this._itemGrid.resizeOnItemUpdate;
  }
  set resizeOnItemUpdate(e) {
    this._itemGrid.resizeOnItemUpdate = e;
  }
  get allowShiftScrollHorizontal() {
    return this._itemGrid.allowShiftScrollHorizontal;
  }
  set allowShiftScrollHorizontal(e) {
    this._itemGrid.allowShiftScrollHorizontal = e;
  }
  set containerResizeToColumns(e) {}
  get containerResizeToColumns() {
    return false;
  }
  get _itemGrid() {
    if (this._itemGridWindow === null) {
      let childByTag = this.findChildByTag("_ITEMGRID");
      if (isItemGridWindow(childByTag)) {
        this._itemGridWindow = childByTag;
      }
    }
    return this._itemGridWindow;
  }
  get _scrollBar() {
    if (this._scrollBarWindow === null) {
      let childByTag = this.findChildByTag("_SCROLLBAR");
      if (isScrollbarWindowForItemGrid(childByTag)) {
        this._scrollBarWindow = childByTag;
        this._scrollBarWindow.addEventListener(WindowEvent.WINDOW_EVENT_ENABLED, this.scrollBarEventProc);
        this._scrollBarWindow.addEventListener(WindowEvent.WINDOW_EVENT_DISABLED, this.scrollBarEventProc);
      }
    }
    return this._scrollBarWindow;
  }
  dispose() {
    if (this._scrollBarWindow !== null) {
      this._scrollBarWindow.removeEventListener(WindowEvent.WINDOW_EVENT_ENABLED, this.scrollBarEventProc);
      this._scrollBarWindow.removeEventListener(WindowEvent.WINDOW_EVENT_DISABLED, this.scrollBarEventProc);
      this._scrollBarWindow = null;
    }
    if (this._itemGridWindow !== null) {
      this._itemGridWindow = null;
    }
    super.dispose();
  }
  addGridItem(windowModel) {
    return this._itemGrid.addGridItem(windowModel);
  }
  addGridItemAt(windowModel, t) {
    return this._itemGrid.addGridItemAt(windowModel, t);
  }
  getGridItemAt(e) {
    return this._itemGrid.getGridItemAt(e);
  }
  getGridItemByID(e) {
    return this._itemGrid.getGridItemByID(e);
  }
  getGridItemByName(e) {
    return this._itemGrid.getGridItemByName(e);
  }
  getGridItemByTag(e) {
    return this._itemGrid.getGridItemByTag(e);
  }
  getGridItemIndex(windowModel) {
    return this._itemGrid.getGridItemIndex(windowModel);
  }
  removeGridItem(windowModel) {
    return this._itemGrid.removeGridItem(windowModel);
  }
  removeGridItemAt(e) {
    return this._itemGrid.removeGridItemAt(e);
  }
  setGridItemIndex(windowModel, t) {
    this._itemGrid.setGridItemIndex(windowModel, t);
  }
  swapGridItems(e, t) {
    this._itemGrid.swapGridItems(e, t);
  }
  swapGridItemsAt(e, t) {
    this._itemGrid.swapGridItemsAt(e, t);
  }
  removeGridItems() {
    this._itemGrid.removeGridItems();
  }
  destroyGridItems() {
    this._itemGrid.destroyGridItems();
  }
  rebuildGridStructure() {
    this._itemGrid.rebuildGridStructure();
  }
  isConstructionReady() {
    return (
      !!(this._itemGridWindow || this.findChildByTag("_ITEMGRID")) &&
      !!(this._scrollBarWindow || this.findChildByTag("_SCROLLBAR"))
    );
  }
  handleScrollBarEvent(event) {
    if (event.type === WindowEvent.WINDOW_EVENT_ENABLED) {
      this.showScrollBar();
    } else {
      if (event.type === WindowEvent.WINDOW_EVENT_DISABLED) {
        this.hideScrollBar();
      }
    }
  }
  hideScrollBar() {
    if (this._scrollBar.visible) {
      this._scrollBar.visible = false;
    }
  }
  showScrollBar() {
    if (!this._scrollBar.visible) {
      this._scrollBar.visible = true;
    }
  }
  updateScrollBarVisibility() {
    if (this._autoHideScrollBar) {
      if (this._scrollBar.testStateFlag(WindowState.WINDOW_STATE_DISABLED) && this._scrollBar.visible) {
        this.hideScrollBar();
      }
    } else {
      if (this._scrollBar.visible) {
        this.showScrollBar();
      }
    }
  }
};
