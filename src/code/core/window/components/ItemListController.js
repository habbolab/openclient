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
  set spacing(e) {
    if (e !== this._spacing) {
      this._spacing = e;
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
  set isPartOfGridWindow(e) {
    this._isPartOfGridWindow = e;
  }
  get allowShiftScrollHorizontal() {
    return this._allowShiftScrollHorizontal;
  }
  set allowShiftScrollHorizontal(e) {
    this._allowShiftScrollHorizontal = e;
  }
  get disableMouseWheel() {
    return this._disableMouseWheel;
  }
  set disableMouseWheel(e) {
    this._disableMouseWheel = e;
  }
  get disableAutodrag() {
    return this._disableAutodrag;
  }
  set disableAutodrag(e) {
    this._disableAutodrag = e;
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
  set scaleToFitItems(e) {
    if (this._scaleToFitItems !== e) {
      this._scaleToFitItems = e;
      this.updateScrollAreaRegion();
    }
  }
  get scaleToFitItems() {
    return this._scaleToFitItems;
  }
  set autoArrangeItems(e) {
    this._arrangeListItems = e;
    this.updateScrollAreaRegion();
  }
  get autoArrangeItems() {
    return this._arrangeListItems;
  }
  set resizeOnItemUpdate(e) {
    this._resizeOnItemUpdate = e;
    if (this._container != null) {
      if (this._horizontal) {
        this._container.setParamFlag(WindowParam.WINDOW_PARAM_REFLECT_HORIZONTAL_RESIZE_TO_PARENT, e);
      } else {
        this._container.setParamFlag(WindowParam.WINDOW_PARAM_REFLECT_VERTICAL_RESIZE_TO_PARENT, e);
      }
    }
  }
  get resizeOnItemUpdate() {
    return this._resizeOnItemUpdate;
  }
  set inverseResizeOnItemUpdate(e) {
    if (e !== this._inverseResizeOnItemUpdate) {
      this._inverseResizeOnItemUpdate = e;
      if (this._container != null) {
        if (this._horizontal) {
          this._container.setParamFlag(WindowParam.WINDOW_PARAM_REFLECT_VERTICAL_RESIZE_TO_PARENT, e);
        } else {
          this._container.setParamFlag(WindowParam.WINDOW_PARAM_REFLECT_HORIZONTAL_RESIZE_TO_PARENT, e);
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
    let u = s.getWindowFactory().getThemeManager();
    this._scrollRatioH = 0;
    this._scrollRatioV = 0;
    this._scrollAreaWidth = 0;
    this._scrollAreaHeight = 0;
    this._horizontal = t === WindowType.WINDOW_TYPE_ITEMLIST_HORIZONTAL;
    this._spacing = Number(u.getPropertyDefaults(r).get(PropertyKeys.ITEM_SPACING).value);
    this._arrangeListItems = !!u.getPropertyDefaults(r).get(PropertyKeys.AUTO_ARRANGE_ITEMS).value;
    this._scaleToFitItems = !!u.getPropertyDefaults(r).get(PropertyKeys.SCALE_TO_FIT_ITEMS).value;
    this._resizeOnItemUpdate = !!u.getPropertyDefaults(r).get(PropertyKeys.RESIZE_ON_ITEM_UPDATE).value;
    this._inverseResizeOnItemUpdate = !!u.getPropertyDefaults(r).get(PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE).value;
    this._allowShiftScrollHorizontal = !!u.getPropertyDefaults(r).get(PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL).value;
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
    let p = this._containerEventListener;
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, p);
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_REMOVED, p);
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, p);
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY, p);
    this._container.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RELOCATED, p);
    this._container.clipping = this.clipping;
    this.resizeOnItemUpdate = this._resizeOnItemUpdate;
  }
  dispose() {
    if (!this._disposed) {
      let e = this._containerEventListener;
      this._container?.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, e);
      this._container?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_REMOVED, e);
      this._container?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, e);
      this._container?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY, e);
      this._container?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_RELOCATED, e);
      this._horizontalSmoothScroller?.dispose();
      this._horizontalSmoothScroller = null;
      this._verticalSmoothScroller?.dispose();
      this._verticalSmoothScroller = null;
    }
    super.dispose();
  }
  cloneChildWindows(e) {
    for (let t = 0; t < this.numListItems; t++) {
      let r = this.getListItemAt(t);
      if (r != null) {
        e.addListItem(r.clone());
      }
    }
  }
  addListItem(e) {
    this._updating = true;
    if (this._horizontal) {
      e.x = this._scrollAreaWidth + (this.numListItems > 0 ? this._spacing : 0);
      this._scrollAreaWidth = e.right;
      this._container.width = this._scrollAreaWidth;
    } else {
      if (this.autoArrangeItems) {
        e.y = this._scrollAreaHeight + (this.numListItems > 0 ? this._spacing : 0);
        this._scrollAreaHeight = e.bottom;
      } else {
        this._scrollAreaHeight = Math.max(this._scrollAreaHeight, e.bottom);
      }
      this._container.height = this._scrollAreaHeight;
    }
    let t = this._container.addChild(e);
    this._updating = false;
    return t;
  }
  addListItemAt(e, t) {
    let r = this._container.addChildAt(e, t);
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
  getListItemIndex(e) {
    return this._container.getChildIndex(e);
  }
  removeListItem(e) {
    let t = this._container.removeChild(e);
    if (t != null) {
      this.updateScrollAreaRegion();
    }
    return t;
  }
  removeListItemAt(e) {
    return this._container.removeChildAt(e);
  }
  setListItemIndex(e, t) {
    this._container.setChildIndex(e, t);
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
  update(e, t) {
    let r = super.update(e, t);
    switch (t.type) {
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
        r = this.process(t);
    }
    return r;
  }
  validateLocalPointIntersection(e, t) {
    return this.isInWindowBounds(e);
  }
  process(e) {
    if (!(e instanceof WindowMouseEvent)) return false;
    switch (e.type) {
      case WindowMouseEvent.WHEEL:
      case WindowMouseEvent.WHEEL_HORIZONTAL:
        return this._isPartOfGridWindow ? false : this.handleScrollWheelEvent(e);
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
    let e = super.properties;
    e.push(this.createProperty(PropertyKeys.ITEM_SPACING, this._spacing));
    e.push(this.createProperty(PropertyKeys.AUTO_ARRANGE_ITEMS, this._arrangeListItems));
    e.push(this.createProperty(PropertyKeys.SCALE_TO_FIT_ITEMS, this._scaleToFitItems));
    e.push(this.createProperty(PropertyKeys.RESIZE_ON_ITEM_UPDATE, this._resizeOnItemUpdate));
    e.push(this.createProperty(PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE, this._inverseResizeOnItemUpdate));
    e.push(this.createProperty(PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL, this._allowShiftScrollHorizontal));
    return e;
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
    let r = this._container.numChildren;
    let a = 0;
    if (this._horizontal) {
      this._scrollAreaWidth = 0;
      this._scrollAreaHeight = this._modelHeight;
      a = 0;
      for (let s = 0; s < r; s++) {
        let o = this._container.getChildAt(s);
        if (o?.visible) {
          o.x = this._scrollAreaWidth;
          this._scrollAreaWidth += o.width + this._spacing;
          if (this._scaleToFitItems) {
            let d = o.height + o.y;
            this._scrollAreaHeight = d > this._scrollAreaHeight ? d : this._scrollAreaHeight;
          }
          if (this._inverseResizeOnItemUpdate) {
            let d = this.getChildRequiredVerticalSpace(o);
            a = d > a ? d : a;
          }
        }
      }
      if (r > 0) {
        this._scrollAreaWidth -= this._spacing;
      }
    } else {
      this._scrollAreaWidth = this._modelWidth;
      this._scrollAreaHeight = 0;
      a = 0;
      for (let s = 0; s < r; s++) {
        let o = this._container.getChildAt(s);
        if (o?.visible) {
          o.y = this._scrollAreaHeight;
          this._scrollAreaHeight += o.height + this._spacing;
          if (this._scaleToFitItems) {
            let d = o.width + o.x;
            this._scrollAreaWidth = d > this._scrollAreaWidth ? d : this._scrollAreaWidth;
          }
          if (this._inverseResizeOnItemUpdate) {
            let d = this.getChildRequiredHorizontalSpace(o);
            a = d > a ? d : a;
          }
        }
      }
      if (r > 0) {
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
    let t = this.maxScrollH;
    if (!Number.isFinite(t) || t <= 0) {
      this._scrollRatioH = 0;
      this._container.x = 0;
      return;
    }
    e = Math.max(0, Math.min(e, t));
    this._scrollRatioH = e / t;
    this._container.x = -e;
  }
  setAbsoluteScrollV(e) {
    let t = this.maxScrollV;
    if (!Number.isFinite(t) || t <= 0) {
      this._scrollRatioV = 0;
      this._container.y = 0;
      return;
    }
    e = Math.max(0, Math.min(e, t));
    this._scrollRatioV = e / t;
    this._container.y = -e;
  }
  setScrollH(e, t) {
    let r = this.maxScrollH;
    if (!Number.isFinite(r) || r <= 0) {
      e = 0;
    }
    if (e < 0) {
      e = 0;
    }
    if (e > 1) {
      e = 1;
    }
    let a = e - this._scrollRatioH;
    if (
      e !== this._scrollRatioH &&
      ((this._scrollRatioH = e),
      (this._container.x = -this._scrollRatioH * r),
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
  setScrollV(e, t) {
    let r = this.maxScrollV;
    if (!Number.isFinite(r) || r <= 0) {
      e = 0;
    }
    if (e < 0) {
      e = 0;
    }
    if (e > 1) {
      e = 1;
    }
    let a = e - this._scrollRatioV;
    if (
      e !== this._scrollRatioV &&
      ((this._scrollRatioV = e),
      (this._container.y = -this._scrollRatioV * r),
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
  handleScrollWheelEvent(e) {
    let t = e;
    let r = this.getScrollWheelHorizontal(t);
    return t.type === WindowMouseEvent.WHEEL_HORIZONTAL && !r
      ? false
      : this.scrollWithWheel(this.getScrollWheelDelta(t), r);
  }
  getScrollWheelHorizontal(e) {
    return e.type === WindowMouseEvent.WHEEL && e.shiftKey && this._allowShiftScrollHorizontal
      ? true
      : this.isScrollHorizontal;
  }
  getScrollWheelDelta(e) {
    return e == null ? 0 : e.type === WindowMouseEvent.WHEEL_HORIZONTAL ? -e.delta : e.delta;
  }
  getSmoothScroller(e) {
    return e ? this.horizontalSmoothScroller : this.verticalSmoothScroller;
  }
  containerEventHandler(e) {
    switch (e.type) {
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
  getChildRequiredHorizontalSpace(e) {
    let t = e.param & WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK;
    if (t === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH) {
      let r = Math.max(0, e.x);
      let a = Math.max(0, this._modelWidth - e.x - e.width);
      return e.limits.minWidth + r + a;
    }
    return t === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MOVE
      ? this._modelWidth - e.x
      : t === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER
        ? e.width
        : e.x + e.width;
  }
  getChildRequiredVerticalSpace(e) {
    let t = e.param & WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK;
    if (t === WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH) {
      let r = e.y;
      let a = this._modelHeight - e.y - e.height;
      return e.limits.minWidth + r + a;
    }
    return t === WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MOVE
      ? this._modelHeight - e.y
      : t === WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER
        ? e.height
        : e.y + e.height;
  }
};
