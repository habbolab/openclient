var ScrollableItemListWindow = class extends WindowController {
  static {
    __name(this, "ScrollableItemListWindow");
  }
  _itemListWindow = null;
  _scrollBarWindow = null;
  _pendingProperties = null;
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
  stopSmoothScrolling() {
    this._itemList.stopSmoothScrolling();
    this._scrollBar.stopSmoothScrolling();
  }
  scrollWithWheel(delta, horizontal = false) {
    return this._itemList.scrollWithWheel(delta, horizontal);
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
  updateScrollBarVisibility(forceShow = false) {
    if (this._autoHideScrollBar) {
      if (this._scrollBar.testStateFlag(WindowState.WINDOW_STATE_DISABLED) && this._scrollBar.visible) {
        this.hideScrollBar();
      }
    } else {
      if (forceShow || this._scrollBar.visible) {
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
  set scrollH(scrollH) {
    this._itemList.scrollH = scrollH;
  }
  set scrollV(scrollV) {
    this._itemList.scrollV = scrollV;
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
  set spacing(spacing) {
    this._itemList.spacing = spacing;
  }
  get scaleToFitItems() {
    return this._itemList.scaleToFitItems;
  }
  set scaleToFitItems(scaleToFitItems) {
    this._itemList.scaleToFitItems = scaleToFitItems;
  }
  get autoArrangeItems() {
    return this._itemList.autoArrangeItems;
  }
  set autoArrangeItems(autoArrangeItems) {
    this._itemList.autoArrangeItems = autoArrangeItems;
  }
  set resizeOnItemUpdate(resizeOnItemUpdate) {
    this._itemList.resizeOnItemUpdate = resizeOnItemUpdate;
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
  addListItemAt(windowModel, index) {
    return this._itemList.addListItemAt(windowModel, index);
  }
  getListItemAt(index) {
    return this._itemList.getListItemAt(index);
  }
  getListItemByID(id) {
    return this._itemList.getListItemByID(id);
  }
  getListItemByName(name) {
    return this._itemList.getListItemByName(name);
  }
  getListItemByTag(tag) {
    return this._itemList.getListItemByTag(tag);
  }
  getListItemIndex(windowModel) {
    return this._itemList.getListItemIndex(windowModel);
  }
  removeListItem(windowModel) {
    return this._itemList.removeListItem(windowModel);
  }
  removeListItemAt(index) {
    return this._itemList.removeListItemAt(index);
  }
  setListItemIndex(windowModel, index) {
    this._itemList.setListItemIndex(windowModel, index);
  }
  swapListItems(firstItem, secondItem) {
    this._itemList.swapListItems(firstItem, secondItem);
  }
  swapListItemsAt(firstIndex, secondIndex) {
    this._itemList.swapListItemsAt(firstIndex, secondIndex);
  }
  groupListItemsWithID(id, result, depth = 0) {
    return this._itemList.groupListItemsWithID(id, result, depth);
  }
  groupListItemsWithTag(tag, result, depth = 0) {
    return this._itemList.groupListItemsWithTag(tag, result, depth);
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
  set disableAutodrag(disableAutodrag) {
    this._itemList.disableAutodrag = disableAutodrag;
  }
  get isPartOfGridWindow() {
    return this._itemList.isPartOfGridWindow;
  }
  set isPartOfGridWindow(isPartOfGridWindow) {
    this._itemList.isPartOfGridWindow = isPartOfGridWindow;
  }
  get properties() {
    let properties = Array.isArray(super.properties) ? super.properties : [];
    properties.push(this.createProperty(PropertyKeys.ITEM_SPACING, this.spacing));
    properties.push(this.createProperty(PropertyKeys.AUTO_ARRANGE_ITEMS, this.autoArrangeItems));
    properties.push(this.createProperty(PropertyKeys.SCALE_TO_FIT_ITEMS, this.scaleToFitItems));
    properties.push(this.createProperty(PropertyKeys.RESIZE_ON_ITEM_UPDATE, this.resizeOnItemUpdate));
    properties.push(this.createProperty(PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE, this.inverseResizeOnItemUpdate));
    properties.push(this.createProperty(PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL, this.allowShiftScrollHorizontal));
    return properties;
  }
  set properties(properties) {
    if (!Array.isArray(properties)) {
      super.properties = properties;
      return;
    }
    if (!this.isConstructionReady()) {
      this._pendingProperties = properties.slice();
      super.properties = properties;
      return;
    }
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
        case PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE:
          this.inverseResizeOnItemUpdate = property.value;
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
      let itemlist = this.findChildByTag("_ITEMLIST");
      if (isItemListWindowForScrollableList(itemlist)) {
        this._itemListWindow = itemlist;
        this.applyPendingProperties();
        this.connectScrollBar();
      }
    }
    return this._itemListWindow ?? null;
  }
  resolveScrollBar() {
    if (this._scrollBarWindow == null) {
      let scrollbar = this.findChildByTag("_SCROLLBAR");
      if (isScrollbarWindowForItemList(scrollbar)) {
        this._scrollBarWindow = scrollbar;
        this._scrollBarWindow.addEventListener(WindowEvent.WINDOW_EVENT_ENABLED, this.scrollBarEventProc);
        this._scrollBarWindow.addEventListener(WindowEvent.WINDOW_EVENT_DISABLED, this.scrollBarEventProc);
        this.applyPendingProperties();
        this.connectScrollBar();
      }
    }
    return this._scrollBarWindow ?? null;
  }
  connectScrollBar() {
    let itemList = this.resolveItemList();
    let scrollBar = this.resolveScrollBar();
    if (!(itemList == null || scrollBar == null)) {
      scrollBar.scrollable = itemList;
      if (scrollBar.testStateFlag(WindowState.WINDOW_STATE_DISABLED) && this._autoHideScrollBar) {
        this.hideScrollBar();
      }
    }
  }
  get inverseResizeOnItemUpdate() {
    return this._itemList.inverseResizeOnItemUpdate;
  }
  set inverseResizeOnItemUpdate(inverseResizeOnItemUpdate) {
    this._itemList.inverseResizeOnItemUpdate = inverseResizeOnItemUpdate;
  }
  get allowShiftScrollHorizontal() {
    return this._itemList.allowShiftScrollHorizontal;
  }
  set allowShiftScrollHorizontal(allowShiftScrollHorizontal) {
    this._itemList.allowShiftScrollHorizontal = allowShiftScrollHorizontal;
  }
  get disableMouseWheel() {
    return this._itemList.disableMouseWheel;
  }
  set disableMouseWheel(disableMouseWheel) {
    this._itemList.disableMouseWheel = disableMouseWheel;
  }
};
