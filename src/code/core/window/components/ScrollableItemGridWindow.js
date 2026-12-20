var ScrollableItemGridWindow = class extends WindowController {
  static {
    __name(this, "ScrollableItemGridWindow");
  }
  _itemGridWindow = null;
  _scrollBarWindow = null;
  _autoHideScrollBar = true;
  scrollBarEventProc = __name((event) => this.handleScrollBarEvent(event), "scrollBarEventProc");
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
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
  set properties(properties) {
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.ITEM_SPACING:
          this.spacing = property.value;
          break;
        case PropertyKeys.SCALE_TO_FIT_ITEMS:
          this.scaleToFitItems = property.value;
          break;
        case PropertyKeys.RESIZE_ON_ITEM_UPDATE:
          this.resizeOnItemUpdate = property.value;
          break;
        case PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL:
          this.allowShiftScrollHorizontal = property.value;
          break;
        case PropertyKeys.AUTO_ARRANGE_ITEMS:
          this.autoArrangeItems = property.value;
          break;
      }
    super.properties = properties;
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
  set scrollH(scrollH) {
    this._itemGrid.scrollH = scrollH;
  }
  get scrollV() {
    return this._itemGrid.scrollV;
  }
  set scrollV(scrollV) {
    this._itemGrid.scrollV = scrollV;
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
  set autoArrangeItems(autoArrangeItems) {
    this._itemGrid.autoArrangeItems = autoArrangeItems;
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
  set shouldRebuildGridOnResize(shouldRebuildGridOnResize) {
    this._itemGrid.shouldRebuildGridOnResize = shouldRebuildGridOnResize;
  }
  get spacing() {
    return this._itemGrid.spacing;
  }
  set spacing(spacing) {
    this._itemGrid.spacing = spacing;
  }
  set verticalSpacing(verticalSpacing) {
    this._itemGrid.verticalSpacing = verticalSpacing;
  }
  get scaleToFitItems() {
    return this._itemGrid.scaleToFitItems;
  }
  set scaleToFitItems(scaleToFitItems) {
    this._itemGrid.scaleToFitItems = scaleToFitItems;
  }
  get resizeOnItemUpdate() {
    return this._itemGrid.resizeOnItemUpdate;
  }
  set resizeOnItemUpdate(resizeOnItemUpdate) {
    this._itemGrid.resizeOnItemUpdate = resizeOnItemUpdate;
  }
  get allowShiftScrollHorizontal() {
    return this._itemGrid.allowShiftScrollHorizontal;
  }
  set allowShiftScrollHorizontal(allowShiftScrollHorizontal) {
    this._itemGrid.allowShiftScrollHorizontal = allowShiftScrollHorizontal;
  }
  set containerResizeToColumns(containerResizeToColumns) {}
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
  addGridItemAt(windowModel, index) {
    return this._itemGrid.addGridItemAt(windowModel, index);
  }
  getGridItemAt(index) {
    return this._itemGrid.getGridItemAt(index);
  }
  getGridItemByID(id) {
    return this._itemGrid.getGridItemByID(id);
  }
  getGridItemByName(name) {
    return this._itemGrid.getGridItemByName(name);
  }
  getGridItemByTag(tag) {
    return this._itemGrid.getGridItemByTag(tag);
  }
  getGridItemIndex(windowModel) {
    return this._itemGrid.getGridItemIndex(windowModel);
  }
  removeGridItem(windowModel) {
    return this._itemGrid.removeGridItem(windowModel);
  }
  removeGridItemAt(index) {
    return this._itemGrid.removeGridItemAt(index);
  }
  setGridItemIndex(windowModel, index) {
    this._itemGrid.setGridItemIndex(windowModel, index);
  }
  swapGridItems(firstItem, secondItem) {
    this._itemGrid.swapGridItems(firstItem, secondItem);
  }
  swapGridItemsAt(firstIndex, secondIndex) {
    this._itemGrid.swapGridItemsAt(firstIndex, secondIndex);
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
