var ScrollBarController = class ScrollBarController extends InteractiveController {
  static {
    __name(this, "ScrollBarController");
  }
  static SCROLL_STEP_SIZE = 15;
  static SCROLL_BUTTON_INCREMENT = "increment";
  static SCROLL_BUTTON_DECREMENT = "decrement";
  static SCROLL_SLIDER_TRACK = "slider_track";
  static SCROLL_SLIDER_BAR = "slider_bar";
  _offset = 0;
  _scrollStep = 0.1;
  _scrollable = null;
  _horizontal = false;
  _targetName = null;
  _isUpdatingScrollable = false;
  _smoothScroller = null;
  _scrollButtonProcedure = __name((e, t) => this.scrollButtonEventProc(e, t), "_scrollButtonProcedure");
  _scrollableChangedListener = __name((event) => this.onScrollableChanged(event), "_scrollableChangedListener");
  _scrollableScrolledListener = __name((event) => this.onScrollableScrolled(event), "_scrollableScrolledListener");
  get scrollH() {
    return this._horizontal ? this._offset : 0;
  }
  get scrollV() {
    return this._horizontal ? 0 : this._offset;
  }
  get scrollable() {
    return this._scrollable;
  }
  set scrollH(e) {
    if (this._horizontal && this.setScrollPosition(e, true)) {
      this.updateLiftSizeAndPosition();
    }
  }
  set scrollV(e) {
    if (!this._horizontal && this.setScrollPosition(e, true)) {
      this.updateLiftSizeAndPosition();
    }
  }
  set scrollable(scrollable) {
    if (this._scrollable != null && !this._scrollable.disposed) {
      this._scrollable.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this._scrollableChangedListener);
      this._scrollable.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this._scrollableChangedListener);
      this._scrollable.removeEventListener(WindowEvent.WINDOW_EVENT_SCROLL, this._scrollableScrolledListener);
    }
    this._scrollable = scrollable;
    if (this._scrollable != null && !this._scrollable.disposed) {
      this._scrollable.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this._scrollableChangedListener);
      this._scrollable.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this._scrollableChangedListener);
      this._scrollable.addEventListener(WindowEvent.WINDOW_EVENT_SCROLL, this._scrollableScrolledListener);
      this.setScrollPosition(this._horizontal ? this._scrollable.scrollH : this._scrollable.scrollV, false);
      this.updateLiftSizeAndPosition();
    }
  }
  get horizontal() {
    return this._horizontal;
  }
  get vertical() {
    return !this._horizontal;
  }
  get properties() {
    let properties = super.properties;
    let name = this._scrollable?.name ?? this._targetName;
    if (name == null) {
      properties.push(this.getDefaultProperty(PropertyKeys.SCROLLABLE));
    } else {
      properties.push(this.createProperty(PropertyKeys.SCROLLABLE, name));
    }
    return properties;
  }
  set properties(e) {
    for (let t of e)
      if (t.key === PropertyKeys.SCROLLABLE) {
        this._targetName = t.value;
        this._scrollable = null;
      }
    super.properties = e;
  }
  get track() {
    return this.findChildByName(ScrollBarController.SCROLL_SLIDER_TRACK);
  }
  get lift() {
    return this.track?.findChildByName(ScrollBarController.SCROLL_SLIDER_BAR);
  }
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this._pixelHitTestEnabled = false;
    this._horizontal = t === WindowType.WINDOW_TYPE_SCROLLBAR_HORIZONTAL;
    this._smoothScroller = new SmoothScroller(
      this.getSmoothScrollOffset.bind(this),
      this.setSmoothScrollOffset.bind(this),
      this.getSmoothScrollStep.bind(this),
      200,
      60,
      true,
      null,
      ScrollBarController.SCROLL_STEP_SIZE,
    );
    let u = [];
    this.groupChildrenWithTag(WindowController.TAG_INTERNAL, u, -1);
    for (let p of u) p.procedure = this._scrollButtonProcedure;
    this.updateLiftSizeAndPosition();
  }
  dispose() {
    this.scrollable = null;
    this._smoothScroller?.dispose();
    this._smoothScroller = null;
    super.dispose();
  }
  enable() {
    if (super.enable()) {
      let e = [];
      this.groupChildrenWithTag(WindowController.TAG_INTERNAL, e, -1);
      for (let t of e) t.enable();
      return true;
    }
    return false;
  }
  disable() {
    if (super.disable()) {
      let e = [];
      this.groupChildrenWithTag(WindowController.TAG_INTERNAL, e, -1);
      for (let t of e) t.disable();
      return true;
    }
    return false;
  }
  setScrollPosition(offset, t, r = false) {
    if ((this._scrollable == null || this._scrollable.disposed) && !this.resolveScrollTarget()) return false;
    if (offset < 0) {
      offset = 0;
    }
    if (offset > 1) {
      offset = 1;
    }
    let a = false;
    let s = offset - this._offset;
    this._offset = offset;
    if (t && this._scrollable != null) {
      if (this._horizontal) {
        a = this._scrollable.scrollH !== this._offset;
        if (a) {
          this._scrollable.scrollH = this._offset;
        }
      } else {
        a = this._scrollable.scrollV !== this._offset;
        if (a) {
          this._scrollable.scrollV = this._offset;
        }
      }
    }
    if (!r && this._smoothScroller != null && this._smoothScroller.isScrolling) {
      this._smoothScroller.adjustStartPosition(s);
    }
    return a;
  }
  update(windowController, windowEvent) {
    switch (windowController.name) {
      case ScrollBarController.SCROLL_SLIDER_BAR:
        if (windowEvent.type === WindowEvent.WINDOW_EVENT_CHILD_RELOCATED && !this._isUpdatingScrollable) {
          let a = windowController;
          if (this._horizontal) {
            this.setScrollPosition(a.scrollbarOffsetX, true);
          } else {
            this.setScrollPosition(a.scrollbarOffsetY, true);
          }
        }
        break;
    }
    let r = super.update(windowController, windowEvent);
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_PARENT_ADDED) {
      if (this._scrollable != null && this._scrollable.parent?.name === SubstituteParentController.NAME) {
        this.scrollable = null;
      }
      if (this._scrollable == null) {
        this.resolveScrollTarget();
      }
    }
    if (windowController === this) {
      if (windowEvent.type === WindowEvent.WINDOW_EVENT_RESIZED) {
        this.updateLiftSizeAndPosition();
      } else {
        if (windowEvent.type === WindowMouseEvent.WHEEL) {
          this.scrollWithWheel(windowEvent.delta);
          r = true;
        }
      }
    }
    return r;
  }
  updateLiftSizeAndPosition() {
    if ((this._scrollable == null || this._scrollable.disposed) && (this._disposed || !this.resolveScrollTarget()))
      return;
    let e = 1;
    let track = this.track;
    let lift = this.lift;
    if (lift !== null && track !== null && this._scrollable != null)
      if (this._horizontal) {
        e = this._scrollable.visibleRegion.width / this._scrollable.scrollableRegion.width;
        if (e > 1) {
          e = 1;
        }
        let a = e * track.width;
        lift.width = a;
        lift.x = Math.round(this._scrollable.scrollH * (track.width - a));
      } else {
        e = this._scrollable.visibleRegion.height / this._scrollable.scrollableRegion.height;
        if (e > 1) {
          e = 1;
        }
        let a = e * track.height;
        lift.height = a;
        lift.y = Math.round(this._scrollable.scrollV * (track.height - lift.height));
      }
    if (e === 1) {
      this.disable();
    } else {
      this.enable();
    }
  }
  scrollButtonEventProc(windowEvent, windowModel) {
    let r = false;
    if (windowEvent.type === WindowMouseEvent.DOWN || windowEvent.type === WindowTouchEvent.WINDOW_EVENT_TOUCH_TAP) {
      if (windowModel.name === ScrollBarController.SCROLL_BUTTON_INCREMENT) {
        if (this._scrollable != null) {
          this._isUpdatingScrollable = true;
          if (this._horizontal) {
            this.scrollH += ScrollBarController.SCROLL_STEP_SIZE / this._scrollable.maxScrollH;
          } else {
            this.scrollV += ScrollBarController.SCROLL_STEP_SIZE / this._scrollable.maxScrollV;
          }
          this._isUpdatingScrollable = false;
        }
      } else if (windowModel.name === ScrollBarController.SCROLL_BUTTON_DECREMENT) {
        if (this._scrollable != null) {
          this._isUpdatingScrollable = true;
          if (this._horizontal) {
            this.scrollH -= ScrollBarController.SCROLL_STEP_SIZE / this._scrollable.maxScrollH;
          } else {
            this.scrollV -= ScrollBarController.SCROLL_STEP_SIZE / this._scrollable.maxScrollV;
          }
          this._isUpdatingScrollable = false;
        }
      } else if (windowModel.name === ScrollBarController.SCROLL_SLIDER_TRACK && this._scrollable != null) {
        let a = 0;
        let s = 0;
        if (windowEvent instanceof WindowMouseEvent || windowEvent instanceof WindowTouchEvent) {
          a = windowEvent.localX;
          s = windowEvent.localY;
        }
        let childByName = windowModel.getChildByName(ScrollBarController.SCROLL_SLIDER_BAR);
        if (childByName !== null) {
          if (this._horizontal) {
            if (a < childByName.x) {
              this.scrollH -=
                (this._scrollable.visibleRegion.width - ScrollBarController.SCROLL_STEP_SIZE) /
                this._scrollable.maxScrollH;
            } else {
              if (a > childByName.right) {
                this.scrollH +=
                  (this._scrollable.visibleRegion.width - ScrollBarController.SCROLL_STEP_SIZE) /
                  this._scrollable.maxScrollH;
              }
            }
          } else {
            if (s < childByName.y) {
              this.scrollV -=
                (this._scrollable.visibleRegion.height - ScrollBarController.SCROLL_STEP_SIZE) /
                this._scrollable.maxScrollV;
            } else {
              if (s > childByName.bottom) {
                this.scrollV +=
                  (this._scrollable.visibleRegion.height - ScrollBarController.SCROLL_STEP_SIZE) /
                  this._scrollable.maxScrollV;
              }
            }
          }
          r = true;
        }
      }
    }
    if (windowEvent.type === WindowMouseEvent.WHEEL) {
      this.scrollWithWheel(windowEvent.delta);
      r = true;
    }
    if (r) {
      this.updateLiftSizeAndPosition();
    }
  }
  resolveScrollTarget() {
    if (this._scrollable != null && !this._scrollable.disposed) return true;
    if (this._targetName != null) {
      let parentByName = this.findParentByName(this._targetName);
      if (isScrollableWindow(parentByName)) {
        this.scrollable = parentByName;
        return true;
      }
      if (isWindowContainer(this._parent) && !isDesktopWindow(this._parent)) {
        let childByName = this._parent.findChildByName(this._targetName);
        if (isScrollableWindow(childByName)) {
          this.scrollable = childByName;
          return true;
        }
      }
    }
    if (isScrollableWindow(this._parent)) {
      this.scrollable = this._parent;
      return true;
    }
    if (isWindowContainer(this._parent) && !isDesktopWindow(this._parent)) {
      let numChildren = this._parent.numChildren;
      for (let i = 0; i < numChildren; i++) {
        let r = this._parent.getChildAt(i);
        if (isScrollableWindow(r)) {
          this.scrollable = r;
          return true;
        }
      }
    }
    return false;
  }
  onScrollableChanged(windowEvent) {
    this.updateLiftSizeAndPosition();
    this.setScrollPosition(this._offset, false);
  }
  onScrollableScrolled(windowEvent) {
    if (this._scrollable != null) {
      this.setScrollPosition(this._horizontal ? this._scrollable.scrollH : this._scrollable.scrollV, false);
    }
    this.updateLiftSizeAndPosition();
  }
  scrollWithWheel(e) {
    return this._smoothScroller != null && this._smoothScroller.scrollWithWheel(e);
  }
  getSmoothScrollOffset() {
    return this._offset;
  }
  setSmoothScrollOffset(e) {
    if (this.setScrollPosition(e, true, true)) {
      this.updateLiftSizeAndPosition();
    }
  }
  getSmoothScrollStep() {
    return SmoothScroller.DEFAULT_SCROLL_STEP / this._scrollStep;
  }
};
