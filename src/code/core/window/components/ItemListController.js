var ItemListController = class extends WindowController {
  static {
    __name(this, "ItemListController");
  }
  _scrollRatioH = 0;
  _scrollRatioV = 0;
  _scrollAreaWidth = 0;
  _scrollAreaHeight = 0;
  _container;
  _resizing = false;
  _updating = false;
  _spacing = 0;
  _horizontal = false;
  _arrangeListItems = false;
  _scaleToFitItems = false;
  _resizeOnItemUpdate = false;
  _inverseResizeOnItemUpdate = false;
  _allowShiftScrollHorizontal = false;
  _horizontalSmoothScroller = null;
  _verticalSmoothScroller = null;
  _disableAutodrag = false;
  _disableMouseWheel = false;
  _isPartOfGridWindow = false;
  _containerEventListener = __name((windowEvent) => {
    this.containerEventHandler(windowEvent);
  }, "_containerEventListener");
  get spacing() {
    return this._spacing;
  }
  set spacing(spacing) {
    if (spacing !== this._spacing) {
      this._spacing = spacing;
      this.updateScrollAreaRegion();
    }
  }
  get scrollH() {
    return this._scrollRatioH;
  }
  set scrollH(scrollH) {
    this.setScrollH(scrollH, false);
  }
  get scrollV() {
    return this._scrollRatioV;
  }
  set scrollV(scrollV) {
    this.setScrollV(scrollV, false);
  }
  get maxScrollH() {
    return Math.max(0, this._scrollAreaWidth - this.width);
  }
  get maxScrollV() {
    return Math.max(0, this._scrollAreaHeight - this.height);
  }
  get isPartOfGridWindow() {
    return this._isPartOfGridWindow;
  }
  set isPartOfGridWindow(isPartOfGridWindow) {
    this._isPartOfGridWindow = isPartOfGridWindow;
  }
  get allowShiftScrollHorizontal() {
    return this._allowShiftScrollHorizontal;
  }
  set allowShiftScrollHorizontal(allowShiftScrollHorizontal) {
    this._allowShiftScrollHorizontal = allowShiftScrollHorizontal;
  }
  get disableMouseWheel() {
    return this._disableMouseWheel;
  }
  set disableMouseWheel(disableMouseWheel) {
    this._disableMouseWheel = disableMouseWheel;
  }
  get disableAutodrag() {
    return this._disableAutodrag;
  }
  set disableAutodrag(disableAutodrag) {
    this._disableAutodrag = disableAutodrag;
  }
  get scrollableWindow() {
    return this;
  }
  get visibleRegion() {
    return new FlashRectangle(
      this._scrollRatioH * this.maxScrollH,
      this._scrollRatioV * this.maxScrollV,
      this.width,
      this.height,
    );
  }
  get scrollableRegion() {
    return this._container.rectangle;
  }
  set scaleToFitItems(scaleToFitItems) {
    if (this._scaleToFitItems !== scaleToFitItems) {
      this._scaleToFitItems = scaleToFitItems;
      this.updateScrollAreaRegion();
    }
  }
  get scaleToFitItems() {
    return this._scaleToFitItems;
  }
  set autoArrangeItems(arrangeListItems) {
    this._arrangeListItems = arrangeListItems;
    this.updateScrollAreaRegion();
  }
  get autoArrangeItems() {
    return this._arrangeListItems;
  }
  set resizeOnItemUpdate(resizeOnItemUpdate) {
    this._resizeOnItemUpdate = resizeOnItemUpdate;
  }
  get resizeOnItemUpdate() {
    return this._resizeOnItemUpdate;
  }
  set inverseResizeOnItemUpdate(inverseResizeOnItemUpdate) {
    if (inverseResizeOnItemUpdate !== this._inverseResizeOnItemUpdate) {
      this._inverseResizeOnItemUpdate = inverseResizeOnItemUpdate;
      if (this._container != null) {
        if (this._horizontal) {
          this._container.setParamFlag(
            WindowParam.WINDOW_PARAM_REFLECT_VERTICAL_RESIZE_TO_PARENT,
            inverseResizeOnItemUpdate,
          );
        } else {
          this._container.setParamFlag(
            WindowParam.WINDOW_PARAM_REFLECT_HORIZONTAL_RESIZE_TO_PARENT,
            inverseResizeOnItemUpdate,
          );
        }
      }
      this.updateScrollAreaRegion();
    }
  }
  get inverseResizeOnItemUpdate() {
    return this._inverseResizeOnItemUpdate;
  }
  get iterator() {
    return new ItemListIterator(this);
  }
  get firstListItem() {
    return this.numListItems > 0 ? this.getListItemAt(0) : null;
  }
  get lastListItem() {
    return this.numListItems > 0 ? this.getListItemAt(this.numListItems - 1) : null;
  }
  get clipping() {
    return super.clipping;
  }
  set clipping(clipping) {
    super.clipping = clipping;
    if (this._container != null) {
      this._container.clipping = clipping;
    }
  }
  get numListItems() {
    return this._container != null ? this._container.numChildren : 0;
  }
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
    let themeManager = context.getWindowFactory().getThemeManager();
    this._scrollRatioH = 0;
    this._scrollRatioV = 0;
    this._scrollAreaWidth = 0;
    this._scrollAreaHeight = 0;
    this._horizontal = type === WindowType.WINDOW_TYPE_ITEMLIST_HORIZONTAL;
    this._spacing = Number(themeManager.getPropertyDefaults(style).get(PropertyKeys.ITEM_SPACING).value);
    this._arrangeListItems = !!themeManager.getPropertyDefaults(style).get(PropertyKeys.AUTO_ARRANGE_ITEMS).value;
    this._scaleToFitItems = !!themeManager.getPropertyDefaults(style).get(PropertyKeys.SCALE_TO_FIT_ITEMS).value;
    this._resizeOnItemUpdate = !!themeManager.getPropertyDefaults(style).get(PropertyKeys.RESIZE_ON_ITEM_UPDATE).value;
    this._inverseResizeOnItemUpdate = !!themeManager
      .getPropertyDefaults(style)
      .get(PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE).value;
    this._allowShiftScrollHorizontal = !!themeManager
      .getPropertyDefaults(style)
      .get(PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL).value;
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
    this._pixelHitTestEnabled =
      this._background || !this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
    this._container = this._context.create(
      "_CONTAINER",
      "",
      WindowType.WINDOW_TYPE_CONTAINER,
      WindowStyle.WINDOW_STYLE_DEFAULT,
      WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT |
        WindowParam.WINDOW_PARAM_RELATIVE_SCALE_FIXED |
        WindowParam.WINDOW_PARAM_NULL,
      new FlashRectangle(0, 0, this.width, this.height),
      null,
      this,
      0,
      null,
      "",
      [WindowController.TAG_INTERNAL, WindowController.TAG_EXCLUDE],
    );
    let containerEventListener = this._containerEventListener;
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, containerEventListener);
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_REMOVED, containerEventListener);
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, containerEventListener);
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY, containerEventListener);
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RELOCATED, containerEventListener);
    this._container.clipping = this.clipping;
  }
  dispose() {
    if (!this._disposed) {
      let containerEventListener = this._containerEventListener;
      this._container?.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, containerEventListener);
      this._container?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_REMOVED, containerEventListener);
      this._container?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, containerEventListener);
      this._container?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY, containerEventListener);
      this._container?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_RELOCATED, containerEventListener);
      this._horizontalSmoothScroller?.dispose();
      this._horizontalSmoothScroller = null;
      this._verticalSmoothScroller?.dispose();
      this._verticalSmoothScroller = null;
    }
    super.dispose();
  }
  cloneChildWindows(windowController) {
    for (let i = 0; i < this.numListItems; i++) {
      let listItem = this.getListItemAt(i);
      if (listItem != null) {
        windowController.addListItem(listItem.clone());
      }
    }
  }
  addListItem(windowModel) {
    this._updating = true;
    if (this._horizontal) {
      windowModel.x = this._scrollAreaWidth + (this.numListItems > 0 ? this._spacing : 0);
      this._scrollAreaWidth = windowModel.right;
      this._container.width = this._scrollAreaWidth;
    } else {
      if (this.autoArrangeItems) {
        windowModel.y = this._scrollAreaHeight + (this.numListItems > 0 ? this._spacing : 0);
        this._scrollAreaHeight = windowModel.bottom;
      } else {
        this._scrollAreaHeight = Math.max(this._scrollAreaHeight, windowModel.bottom);
      }
      this._container.height = this._scrollAreaHeight;
    }
    let addedItem = this._container.addChild(windowModel);
    this._updating = false;
    return addedItem;
  }
  addListItemAt(windowModel, index) {
    let addedItem = this._container.addChildAt(windowModel, index);
    this.updateScrollAreaRegion();
    return addedItem;
  }
  getListItemAt(index) {
    return this._container.getChildAt(index);
  }
  getListItemByID(id) {
    return this._container.getChildByID(id);
  }
  getListItemByName(name) {
    return this._container.getChildByName(name);
  }
  getListItemByTag(tag) {
    return this._container.getChildByTag(tag);
  }
  getListItemIndex(windowModel) {
    return this._container.getChildIndex(windowModel);
  }
  removeListItem(windowModel) {
    let removedItem = this._container.removeChild(windowModel);
    if (removedItem != null) {
      this.updateScrollAreaRegion();
    }
    return removedItem;
  }
  removeListItemAt(index) {
    return this._container.removeChildAt(index);
  }
  setListItemIndex(windowModel, index) {
    this._container.setChildIndex(windowModel, index);
  }
  swapListItems(firstItem, secondItem) {
    this._container.swapChildren(firstItem, secondItem);
    this.updateScrollAreaRegion();
  }
  groupListItemsWithID(id, result, depth = 0) {
    return this._container.groupChildrenWithID(id, result, depth);
  }
  groupListItemsWithTag(tag, result, depth = 0) {
    return this._container.groupChildrenWithTag(tag, result, depth);
  }
  swapListItemsAt(firstIndex, secondIndex) {
    this._container.swapChildrenAt(firstIndex, secondIndex);
    this.updateScrollAreaRegion();
  }
  removeListItems() {
    for (this._updating = true; this.numListItems > 0;) this._container.removeChildAt(0);
    this._updating = false;
    this.updateScrollAreaRegion();
  }
  destroyListItems() {
    for (this._updating = true; this.numListItems > 0;) this._container.removeChildAt(0)?.destroy();
    this._updating = false;
    this.updateScrollAreaRegion();
  }
  arrangeListItems() {
    this.updateScrollAreaRegion();
  }
  populate(items) {
    this._container.populate(items);
    this.updateScrollAreaRegion();
  }
  update(windowController, windowEvent) {
    let handled = super.update(windowController, windowEvent);
    switch (windowEvent.type) {
      case WindowEvent.WINDOW_EVENT_RESIZE:
        this._resizing = true;
        break;
      case WindowEvent.WINDOW_EVENT_RESIZED:
        if (!this._scaleToFitItems && !this._inverseResizeOnItemUpdate) {
          if (this._horizontal) {
            this._container.height = this._modelHeight;
          } else {
            this._container.width = this._modelWidth;
          }
        }
        this.updateScrollAreaRegion();
        this._resizing = false;
        break;
      default:
        handled = this.process(windowEvent);
    }
    return handled;
  }
  validateLocalPointIntersection(point, bitmapData) {
    return this.isInWindowBounds(point);
  }
  process(windowEvent) {
    if (!(windowEvent instanceof WindowMouseEvent)) return false;
    switch (windowEvent.type) {
      case WindowMouseEvent.WHEEL:
      case WindowMouseEvent.WHEEL_HORIZONTAL:
        return this._isPartOfGridWindow ? false : this.handleScrollWheelEvent(windowEvent);
    }
    return false;
  }
  get isScrollHorizontal() {
    return this._horizontal;
  }
  stopSmoothScrolling() {
    this._horizontalSmoothScroller?.stop();
    this._verticalSmoothScroller?.stop();
  }
  scrollWithWheel(delta, horizontal = false) {
    return this.getSmoothScroller(horizontal).scrollWithWheel(delta);
  }
  get properties() {
    let properties = super.properties;
    properties.push(this.createProperty(PropertyKeys.ITEM_SPACING, this._spacing));
    properties.push(this.createProperty(PropertyKeys.AUTO_ARRANGE_ITEMS, this._arrangeListItems));
    properties.push(this.createProperty(PropertyKeys.SCALE_TO_FIT_ITEMS, this._scaleToFitItems));
    properties.push(this.createProperty(PropertyKeys.RESIZE_ON_ITEM_UPDATE, this._resizeOnItemUpdate));
    properties.push(this.createProperty(PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE, this._inverseResizeOnItemUpdate));
    properties.push(this.createProperty(PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL, this._allowShiftScrollHorizontal));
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
        case PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE:
          this.inverseResizeOnItemUpdate = property.value;
          break;
        case PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL:
          this.allowShiftScrollHorizontal = property.value;
          break;
        case PropertyKeys.AUTO_ARRANGE_ITEMS:
          this._arrangeListItems = property.value;
          break;
      }
    super.properties = properties;
  }
  stopDragging() {}
  updateScrollAreaRegion() {
    if (!this._arrangeListItems || this._updating || this._container == null) return;
    this._updating = true;
    let scrollX = Math.max(0, -this._container.x);
    let scrollY = Math.max(0, -this._container.y);
    let numChildren = this._container.numChildren;
    let requiredSize = 0;
    if (this._horizontal) {
      this._scrollAreaWidth = 0;
      this._scrollAreaHeight = this._modelHeight;
      requiredSize = 0;
      for (let i = 0; i < numChildren; i++) {
        let child = this._container.getChildAt(i);
        if (child?.visible) {
          child.x = this._scrollAreaWidth;
          this._scrollAreaWidth += child.width + this._spacing;
          if (this._scaleToFitItems) {
            let childBottom = child.height + child.y;
            this._scrollAreaHeight = childBottom > this._scrollAreaHeight ? childBottom : this._scrollAreaHeight;
          }
          if (this._inverseResizeOnItemUpdate) {
            let childRequiredVerticalSpace = this.getChildRequiredVerticalSpace(child);
            requiredSize = childRequiredVerticalSpace > requiredSize ? childRequiredVerticalSpace : requiredSize;
          }
        }
      }
      if (numChildren > 0) {
        this._scrollAreaWidth -= this._spacing;
      }
    } else {
      this._scrollAreaWidth = this._modelWidth;
      this._scrollAreaHeight = 0;
      requiredSize = 0;
      for (let i = 0; i < numChildren; i++) {
        let child = this._container.getChildAt(i);
        if (child?.visible) {
          child.y = this._scrollAreaHeight;
          this._scrollAreaHeight += child.height + this._spacing;
          if (this._scaleToFitItems) {
            let childRight = child.width + child.x;
            this._scrollAreaWidth = childRight > this._scrollAreaWidth ? childRight : this._scrollAreaWidth;
          }
          if (this._inverseResizeOnItemUpdate) {
            let childRequiredHorizontalSpace = this.getChildRequiredHorizontalSpace(child);
            requiredSize = childRequiredHorizontalSpace > requiredSize ? childRequiredHorizontalSpace : requiredSize;
          }
        }
      }
      if (numChildren > 0) {
        this._scrollAreaHeight -= this._spacing;
      }
    }
    this.setAbsoluteScrollH(scrollX);
    this.setAbsoluteScrollV(scrollY);
    this._container.height = this._scrollAreaHeight;
    this._container.width = this._scrollAreaWidth;
    if (this._inverseResizeOnItemUpdate) {
      if (this._horizontal) {
        this.limits.minHeight = requiredSize;
        this.limits.maxHeight = requiredSize;
        this._container.height = requiredSize;
      } else {
        this.limits.minWidth = requiredSize;
        this.limits.maxWidth = requiredSize;
        this._container.width = requiredSize;
      }
    }
    this._updating = false;
  }
  get horizontalSmoothScroller() {
    if (this._horizontalSmoothScroller == null) {
      this._horizontalSmoothScroller = new SmoothScroller(
        this.getHorizontalScrollPosition.bind(this),
        this.setHorizontalSmoothScrollPosition.bind(this),
        this.getHorizontalMaxScroll.bind(this),
      );
    }
    return this._horizontalSmoothScroller;
  }
  get verticalSmoothScroller() {
    if (this._verticalSmoothScroller == null) {
      this._verticalSmoothScroller = new SmoothScroller(
        this.getVerticalScrollPosition.bind(this),
        this.setVerticalSmoothScrollPosition.bind(this),
        this.getVerticalMaxScroll.bind(this),
      );
    }
    return this._verticalSmoothScroller;
  }
  getHorizontalScrollPosition() {
    return this.scrollH;
  }
  setHorizontalSmoothScrollPosition(position) {
    this.setScrollH(position, true);
  }
  getHorizontalMaxScroll() {
    return this.maxScrollH;
  }
  getVerticalScrollPosition() {
    return this.scrollV;
  }
  setVerticalSmoothScrollPosition(position) {
    this.setScrollV(position, true);
  }
  getVerticalMaxScroll() {
    return this.maxScrollV;
  }
  setAbsoluteScrollH(offset) {
    let maxScrollH = this.maxScrollH;
    if (!Number.isFinite(maxScrollH) || maxScrollH <= 0) {
      this._scrollRatioH = 0;
      this._container.x = 0;
      return;
    }
    offset = Math.max(0, Math.min(offset, maxScrollH));
    this._scrollRatioH = offset / maxScrollH;
    this._container.x = -offset;
  }
  setAbsoluteScrollV(offset) {
    let maxScrollV = this.maxScrollV;
    if (!Number.isFinite(maxScrollV) || maxScrollV <= 0) {
      this._scrollRatioV = 0;
      this._container.y = 0;
      return;
    }
    offset = Math.max(0, Math.min(offset, maxScrollV));
    this._scrollRatioV = offset / maxScrollV;
    this._container.y = -offset;
  }
  setScrollH(scrollRatioH, isSmoothScroll) {
    let maxScrollH = this.maxScrollH;
    if (!Number.isFinite(maxScrollH) || maxScrollH <= 0) {
      scrollRatioH = 0;
    }
    if (scrollRatioH < 0) {
      scrollRatioH = 0;
    }
    if (scrollRatioH > 1) {
      scrollRatioH = 1;
    }
    let delta = scrollRatioH - this._scrollRatioH;
    if (
      scrollRatioH !== this._scrollRatioH &&
      ((this._scrollRatioH = scrollRatioH),
      (this._container.x = -this._scrollRatioH * maxScrollH),
      this._context.invalidate(this._container, this.visibleRegion, WindowRedrawFlag.REDRAW),
      this._events != null)
    ) {
      let scrollEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SCROLL, this, null);
      this._events.dispatchEvent(scrollEvent);
      scrollEvent.recycle();
    }
    if (!isSmoothScroll && this._horizontalSmoothScroller != null && this._horizontalSmoothScroller.isScrolling) {
      this._horizontalSmoothScroller.adjustStartPosition(delta);
    }
  }
  setScrollV(scrollRatioV, isSmoothScroll) {
    let maxScrollV = this.maxScrollV;
    if (!Number.isFinite(maxScrollV) || maxScrollV <= 0) {
      scrollRatioV = 0;
    }
    if (scrollRatioV < 0) {
      scrollRatioV = 0;
    }
    if (scrollRatioV > 1) {
      scrollRatioV = 1;
    }
    let delta = scrollRatioV - this._scrollRatioV;
    if (
      scrollRatioV !== this._scrollRatioV &&
      ((this._scrollRatioV = scrollRatioV),
      (this._container.y = -this._scrollRatioV * maxScrollV),
      this._context.invalidate(this._container, this.visibleRegion, WindowRedrawFlag.REDRAW),
      this._events != null)
    ) {
      let scrollEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SCROLL, this, null);
      this._events.dispatchEvent(scrollEvent);
      scrollEvent.recycle();
    }
    if (!isSmoothScroll && this._verticalSmoothScroller != null && this._verticalSmoothScroller.isScrolling) {
      this._verticalSmoothScroller.adjustStartPosition(delta);
    }
  }
  handleScrollWheelEvent(windowEvent) {
    let mouseEvent = windowEvent;
    let scrollWheelHorizontal = this.getScrollWheelHorizontal(mouseEvent);
    return mouseEvent.type === WindowMouseEvent.WHEEL_HORIZONTAL && !scrollWheelHorizontal
      ? false
      : this.scrollWithWheel(this.getScrollWheelDelta(mouseEvent), scrollWheelHorizontal);
  }
  getScrollWheelHorizontal(windowMouseEvent) {
    return windowMouseEvent.type === WindowMouseEvent.WHEEL &&
      windowMouseEvent.shiftKey &&
      this._allowShiftScrollHorizontal
      ? true
      : this.isScrollHorizontal;
  }
  getScrollWheelDelta(windowMouseEvent) {
    return windowMouseEvent == null
      ? 0
      : windowMouseEvent.type === WindowMouseEvent.WHEEL_HORIZONTAL
        ? -windowMouseEvent.delta
        : windowMouseEvent.delta;
  }
  getSmoothScroller(horizontal) {
    return horizontal ? this.horizontalSmoothScroller : this.verticalSmoothScroller;
  }
  containerEventHandler(windowEvent) {
    switch (windowEvent.type) {
      case WindowEvent.WINDOW_EVENT_CHILD_REMOVED:
        this.updateScrollAreaRegion();
        break;
      case WindowEvent.WINDOW_EVENT_CHILD_RESIZED:
        if (!this._resizing) {
          this.updateScrollAreaRegion();
        }
        break;
      case WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY:
        this.updateScrollAreaRegion();
        break;
      case WindowEvent.WINDOW_EVENT_CHILD_RELOCATED:
        this.updateScrollAreaRegion();
        break;
      case WindowEvent.WINDOW_EVENT_RESIZED:
        if (this._resizeOnItemUpdate && this._container != null) {
          if (this.isScrollHorizontal) {
            this.width = this._container.width;
          } else {
            this.height = this._container.height;
          }
        }
        if (this._events != null) {
          let resizedEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESIZED, this, null);
          this._events.dispatchEvent(resizedEvent);
          resizedEvent.recycle();
        }
        break;
      default:
        break;
    }
  }
  getChildRequiredHorizontalSpace(windowModel) {
    let scaleMode = windowModel.param & WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK;
    if (scaleMode === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH) {
      let leftSpace = Math.max(0, windowModel.x);
      let rightSpace = Math.max(0, this._modelWidth - windowModel.x - windowModel.width);
      return windowModel.limits.minWidth + leftSpace + rightSpace;
    }
    return scaleMode === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MOVE
      ? this._modelWidth - windowModel.x
      : scaleMode === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER
        ? windowModel.width
        : windowModel.x + windowModel.width;
  }
  getChildRequiredVerticalSpace(windowModel) {
    let scaleMode = windowModel.param & WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK;
    if (scaleMode === WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH) {
      let topSpace = windowModel.y;
      let bottomSpace = this._modelHeight - windowModel.y - windowModel.height;
      return windowModel.limits.minWidth + topSpace + bottomSpace;
    }
    return scaleMode === WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MOVE
      ? this._modelHeight - windowModel.y
      : scaleMode === WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER
        ? windowModel.height
        : windowModel.y + windowModel.height;
  }
};
