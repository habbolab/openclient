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
  _containerEventListener = __name((e) => {
    this.containerEventHandler(e);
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
  set scrollH(e) {
    this.setScrollH(e, false);
  }
  get scrollV() {
    return this._scrollRatioV;
  }
  set scrollV(e) {
    this.setScrollV(e, false);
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
  set clipping(e) {
    super.clipping = e;
    if (this._container != null) {
      this._container.clipping = e;
    }
  }
  get numListItems() {
    return this._container != null ? this._container.numChildren : 0;
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    let themeManager = s.getWindowFactory().getThemeManager();
    this._scrollRatioH = 0;
    this._scrollRatioV = 0;
    this._scrollAreaWidth = 0;
    this._scrollAreaHeight = 0;
    this._horizontal = t === WindowType.WINDOW_TYPE_ITEMLIST_HORIZONTAL;
    this._spacing = Number(themeManager.getPropertyDefaults(r).get(PropertyKeys.ITEM_SPACING).value);
    this._arrangeListItems = !!themeManager.getPropertyDefaults(r).get(PropertyKeys.AUTO_ARRANGE_ITEMS).value;
    this._scaleToFitItems = !!themeManager.getPropertyDefaults(r).get(PropertyKeys.SCALE_TO_FIT_ITEMS).value;
    this._resizeOnItemUpdate = !!themeManager.getPropertyDefaults(r).get(PropertyKeys.RESIZE_ON_ITEM_UPDATE).value;
    this._inverseResizeOnItemUpdate = !!themeManager
      .getPropertyDefaults(r)
      .get(PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE).value;
    this._allowShiftScrollHorizontal = !!themeManager
      .getPropertyDefaults(r)
      .get(PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL).value;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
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
      let r = this.getListItemAt(i);
      if (r != null) {
        windowController.addListItem(r.clone());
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
    let t = this._container.addChild(windowModel);
    this._updating = false;
    return t;
  }
  addListItemAt(windowModel, t) {
    let r = this._container.addChildAt(windowModel, t);
    this.updateScrollAreaRegion();
    return r;
  }
  getListItemAt(e) {
    return this._container.getChildAt(e);
  }
  getListItemByID(e) {
    return this._container.getChildByID(e);
  }
  getListItemByName(e) {
    return this._container.getChildByName(e);
  }
  getListItemByTag(e) {
    return this._container.getChildByTag(e);
  }
  getListItemIndex(windowModel) {
    return this._container.getChildIndex(windowModel);
  }
  removeListItem(windowModel) {
    let t = this._container.removeChild(windowModel);
    if (t != null) {
      this.updateScrollAreaRegion();
    }
    return t;
  }
  removeListItemAt(e) {
    return this._container.removeChildAt(e);
  }
  setListItemIndex(windowModel, t) {
    this._container.setChildIndex(windowModel, t);
  }
  swapListItems(e, t) {
    this._container.swapChildren(e, t);
    this.updateScrollAreaRegion();
  }
  groupListItemsWithID(e, t, r = 0) {
    return this._container.groupChildrenWithID(e, t, r);
  }
  groupListItemsWithTag(e, t, r = 0) {
    return this._container.groupChildrenWithTag(e, t, r);
  }
  swapListItemsAt(e, t) {
    this._container.swapChildrenAt(e, t);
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
  populate(e) {
    this._container.populate(e);
    this.updateScrollAreaRegion();
  }
  update(windowController, windowEvent) {
    let r = super.update(windowController, windowEvent);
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
        r = this.process(windowEvent);
    }
    return r;
  }
  validateLocalPointIntersection(e, bitmapData) {
    return this.isInWindowBounds(e);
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
  scrollWithWheel(e, t = false) {
    return this.getSmoothScroller(t).scrollWithWheel(e);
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
        case PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE:
          this.inverseResizeOnItemUpdate = t.value;
          break;
        case PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL:
          this.allowShiftScrollHorizontal = t.value;
          break;
        case PropertyKeys.AUTO_ARRANGE_ITEMS:
          this._arrangeListItems = t.value;
          break;
      }
    super.properties = e;
  }
  stopDragging() {}
  updateScrollAreaRegion() {
    if (!this._arrangeListItems || this._updating || this._container == null) return;
    this._updating = true;
    let e = Math.max(0, -this._container.x);
    let t = Math.max(0, -this._container.y);
    let numChildren = this._container.numChildren;
    let a = 0;
    if (this._horizontal) {
      this._scrollAreaWidth = 0;
      this._scrollAreaHeight = this._modelHeight;
      a = 0;
      for (let i = 0; i < numChildren; i++) {
        let o = this._container.getChildAt(i);
        if (o?.visible) {
          o.x = this._scrollAreaWidth;
          this._scrollAreaWidth += o.width + this._spacing;
          if (this._scaleToFitItems) {
            let d = o.height + o.y;
            this._scrollAreaHeight = d > this._scrollAreaHeight ? d : this._scrollAreaHeight;
          }
          if (this._inverseResizeOnItemUpdate) {
            let childRequiredVerticalSpace = this.getChildRequiredVerticalSpace(o);
            a = childRequiredVerticalSpace > a ? childRequiredVerticalSpace : a;
          }
        }
      }
      if (numChildren > 0) {
        this._scrollAreaWidth -= this._spacing;
      }
    } else {
      this._scrollAreaWidth = this._modelWidth;
      this._scrollAreaHeight = 0;
      a = 0;
      for (let i = 0; i < numChildren; i++) {
        let o = this._container.getChildAt(i);
        if (o?.visible) {
          o.y = this._scrollAreaHeight;
          this._scrollAreaHeight += o.height + this._spacing;
          if (this._scaleToFitItems) {
            let d = o.width + o.x;
            this._scrollAreaWidth = d > this._scrollAreaWidth ? d : this._scrollAreaWidth;
          }
          if (this._inverseResizeOnItemUpdate) {
            let childRequiredHorizontalSpace = this.getChildRequiredHorizontalSpace(o);
            a = childRequiredHorizontalSpace > a ? childRequiredHorizontalSpace : a;
          }
        }
      }
      if (numChildren > 0) {
        this._scrollAreaHeight -= this._spacing;
      }
    }
    this.setAbsoluteScrollH(e);
    this.setAbsoluteScrollV(t);
    this._container.height = this._scrollAreaHeight;
    this._container.width = this._scrollAreaWidth;
    if (this._inverseResizeOnItemUpdate) {
      if (this._horizontal) {
        this.limits.minHeight = a;
        this.limits.maxHeight = a;
        this._container.height = a;
      } else {
        this.limits.minWidth = a;
        this.limits.maxWidth = a;
        this._container.width = a;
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
  setHorizontalSmoothScrollPosition(e) {
    this.setScrollH(e, true);
  }
  getHorizontalMaxScroll() {
    return this.maxScrollH;
  }
  getVerticalScrollPosition() {
    return this.scrollV;
  }
  setVerticalSmoothScrollPosition(e) {
    this.setScrollV(e, true);
  }
  getVerticalMaxScroll() {
    return this.maxScrollV;
  }
  setAbsoluteScrollH(e) {
    let maxScrollH = this.maxScrollH;
    if (!Number.isFinite(maxScrollH) || maxScrollH <= 0) {
      this._scrollRatioH = 0;
      this._container.x = 0;
      return;
    }
    e = Math.max(0, Math.min(e, maxScrollH));
    this._scrollRatioH = e / maxScrollH;
    this._container.x = -e;
  }
  setAbsoluteScrollV(e) {
    let maxScrollV = this.maxScrollV;
    if (!Number.isFinite(maxScrollV) || maxScrollV <= 0) {
      this._scrollRatioV = 0;
      this._container.y = 0;
      return;
    }
    e = Math.max(0, Math.min(e, maxScrollV));
    this._scrollRatioV = e / maxScrollV;
    this._container.y = -e;
  }
  setScrollH(scrollRatioH, t) {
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
    let a = scrollRatioH - this._scrollRatioH;
    if (
      scrollRatioH !== this._scrollRatioH &&
      ((this._scrollRatioH = scrollRatioH),
      (this._container.x = -this._scrollRatioH * maxScrollH),
      this._context.invalidate(this._container, this.visibleRegion, WindowRedrawFlag.REDRAW),
      this._events != null)
    ) {
      let s = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SCROLL, this, null);
      this._events.dispatchEvent(s);
      s.recycle();
    }
    if (!t && this._horizontalSmoothScroller != null && this._horizontalSmoothScroller.isScrolling) {
      this._horizontalSmoothScroller.adjustStartPosition(a);
    }
  }
  setScrollV(scrollRatioV, t) {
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
    let a = scrollRatioV - this._scrollRatioV;
    if (
      scrollRatioV !== this._scrollRatioV &&
      ((this._scrollRatioV = scrollRatioV),
      (this._container.y = -this._scrollRatioV * maxScrollV),
      this._context.invalidate(this._container, this.visibleRegion, WindowRedrawFlag.REDRAW),
      this._events != null)
    ) {
      let s = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SCROLL, this, null);
      this._events.dispatchEvent(s);
      s.recycle();
    }
    if (!t && this._verticalSmoothScroller != null && this._verticalSmoothScroller.isScrolling) {
      this._verticalSmoothScroller.adjustStartPosition(a);
    }
  }
  handleScrollWheelEvent(windowEvent) {
    let t = windowEvent;
    let scrollWheelHorizontal = this.getScrollWheelHorizontal(t);
    return t.type === WindowMouseEvent.WHEEL_HORIZONTAL && !scrollWheelHorizontal
      ? false
      : this.scrollWithWheel(this.getScrollWheelDelta(t), scrollWheelHorizontal);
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
  getSmoothScroller(e) {
    return e ? this.horizontalSmoothScroller : this.verticalSmoothScroller;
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
          let t = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESIZED, this, null);
          this._events.dispatchEvent(t);
          t.recycle();
        }
        break;
      default:
        break;
    }
  }
  getChildRequiredHorizontalSpace(windowModel) {
    let t = windowModel.param & WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK;
    if (t === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH) {
      let r = Math.max(0, windowModel.x);
      let a = Math.max(0, this._modelWidth - windowModel.x - windowModel.width);
      return windowModel.limits.minWidth + r + a;
    }
    return t === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MOVE
      ? this._modelWidth - windowModel.x
      : t === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER
        ? windowModel.width
        : windowModel.x + windowModel.width;
  }
  getChildRequiredVerticalSpace(windowModel) {
    let t = windowModel.param & WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK;
    if (t === WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH) {
      let r = windowModel.y;
      let a = this._modelHeight - windowModel.y - windowModel.height;
      return windowModel.limits.minWidth + r + a;
    }
    return t === WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MOVE
      ? this._modelHeight - windowModel.y
      : t === WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER
        ? windowModel.height
        : windowModel.y + windowModel.height;
  }
};
