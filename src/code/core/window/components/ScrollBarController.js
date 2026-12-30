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
  _scrollButtonProcedure = __name(
    (windowEvent, windowModel) => this.scrollButtonEventProc(windowEvent, windowModel),
    "_scrollButtonProcedure",
  );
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
  set scrollH(scrollH) {
    if (this._horizontal && this.setScrollPosition(scrollH, true)) {
      this.updateLiftSizeAndPosition();
    }
  }
  set scrollV(scrollV) {
    if (!this._horizontal && this.setScrollPosition(scrollV, true)) {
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
  set properties(properties) {
    for (let property of properties)
      if (property.key === PropertyKeys.SCROLLABLE) {
        this._targetName = property.value;
        this._scrollable = null;
      }
    super.properties = properties;
  }
  get track() {
    return this.findChildByName(ScrollBarController.SCROLL_SLIDER_TRACK);
  }
  get lift() {
    return this.track?.findChildByName(ScrollBarController.SCROLL_SLIDER_BAR);
  }
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure,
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
    this._pixelHitTestEnabled = false;
    this._horizontal = type === WindowType.WINDOW_TYPE_SCROLLBAR_HORIZONTAL;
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
    let internalChildren = [];
    this.groupChildrenWithTag(WindowController.TAG_INTERNAL, internalChildren, -1);
    for (let child of internalChildren) child.procedure = this._scrollButtonProcedure;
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
      let internalChildren = [];
      this.groupChildrenWithTag(WindowController.TAG_INTERNAL, internalChildren, -1);
      for (let child of internalChildren) child.enable();
      return true;
    }
    return false;
  }
  disable() {
    if (super.disable()) {
      let internalChildren = [];
      this.groupChildrenWithTag(WindowController.TAG_INTERNAL, internalChildren, -1);
      for (let child of internalChildren) child.disable();
      return true;
    }
    return false;
  }
  setScrollPosition(offset, updateScrollable, isSmoothScroll = false) {
    if ((this._scrollable == null || this._scrollable.disposed) && !this.resolveScrollTarget()) return false;
    if (offset < 0) {
      offset = 0;
    }
    if (offset > 1) {
      offset = 1;
    }
    let changed = false;
    let delta = offset - this._offset;
    this._offset = offset;
    if (updateScrollable && this._scrollable != null) {
      if (this._horizontal) {
        changed = this._scrollable.scrollH !== this._offset;
        if (changed) {
          this._scrollable.scrollH = this._offset;
        }
      } else {
        changed = this._scrollable.scrollV !== this._offset;
        if (changed) {
          this._scrollable.scrollV = this._offset;
        }
      }
    }
    if (!isSmoothScroll && this._smoothScroller != null && this._smoothScroller.isScrolling) {
      this._smoothScroller.adjustStartPosition(delta);
    }
    return changed;
  }
  update(windowController, windowEvent) {
    switch (windowController.name) {
      case ScrollBarController.SCROLL_SLIDER_BAR:
        if (windowEvent.type === WindowEvent.WINDOW_EVENT_CHILD_RELOCATED && !this._isUpdatingScrollable) {
          let lift = windowController;
          if (this._horizontal) {
            this.setScrollPosition(lift.scrollbarOffsetX, true);
          } else {
            this.setScrollPosition(lift.scrollbarOffsetY, true);
          }
        }
        break;
    }
    let handled = super.update(windowController, windowEvent);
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
          handled = true;
        }
      }
    }
    return handled;
  }
  updateLiftSizeAndPosition() {
    if ((this._scrollable == null || this._scrollable.disposed) && (this._disposed || !this.resolveScrollTarget()))
      return;
    let visibleRatio = 1;
    let track = this.track;
    let lift = this.lift;
    if (lift !== null && track !== null && this._scrollable != null)
      if (this._horizontal) {
        visibleRatio = this._scrollable.visibleRegion.width / this._scrollable.scrollableRegion.width;
        if (visibleRatio > 1) {
          visibleRatio = 1;
        }
        let liftWidth = visibleRatio * track.width;
        lift.width = liftWidth;
        lift.x = Math.round(this._scrollable.scrollH * (track.width - liftWidth));
      } else {
        visibleRatio = this._scrollable.visibleRegion.height / this._scrollable.scrollableRegion.height;
        if (visibleRatio > 1) {
          visibleRatio = 1;
        }
        let liftHeight = visibleRatio * track.height;
        lift.height = liftHeight;
        lift.y = Math.round(this._scrollable.scrollV * (track.height - lift.height));
      }
    if (visibleRatio === 1) {
      this.disable();
    } else {
      this.enable();
    }
  }
  scrollButtonEventProc(windowEvent, windowModel) {
    let changed = false;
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
        let localX = 0;
        let localY = 0;
        if (windowEvent instanceof WindowMouseEvent || windowEvent instanceof WindowTouchEvent) {
          localX = windowEvent.localX;
          localY = windowEvent.localY;
        }
        let sliderBar = windowModel.getChildByName(ScrollBarController.SCROLL_SLIDER_BAR);
        if (sliderBar !== null) {
          if (this._horizontal) {
            if (localX < sliderBar.x) {
              this.scrollH -=
                (this._scrollable.visibleRegion.width - ScrollBarController.SCROLL_STEP_SIZE) /
                this._scrollable.maxScrollH;
            } else {
              if (localX > sliderBar.right) {
                this.scrollH +=
                  (this._scrollable.visibleRegion.width - ScrollBarController.SCROLL_STEP_SIZE) /
                  this._scrollable.maxScrollH;
              }
            }
          } else {
            if (localY < sliderBar.y) {
              this.scrollV -=
                (this._scrollable.visibleRegion.height - ScrollBarController.SCROLL_STEP_SIZE) /
                this._scrollable.maxScrollV;
            } else {
              if (localY > sliderBar.bottom) {
                this.scrollV +=
                  (this._scrollable.visibleRegion.height - ScrollBarController.SCROLL_STEP_SIZE) /
                  this._scrollable.maxScrollV;
              }
            }
          }
          changed = true;
        }
      }
    }
    if (windowEvent.type === WindowMouseEvent.WHEEL) {
      this.scrollWithWheel(windowEvent.delta);
      changed = true;
    }
    if (changed) {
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
        let childScrollable = this._parent.findChildByName(this._targetName);
        if (isScrollableWindow(childScrollable)) {
          this.scrollable = childScrollable;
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
        let child = this._parent.getChildAt(i);
        if (isScrollableWindow(child)) {
          this.scrollable = child;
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
  stopSmoothScrolling() {
    this._smoothScroller?.stop();
  }
  scrollWithWheel(delta) {
    return this._smoothScroller != null && this._smoothScroller.scrollWithWheel(delta);
  }
  getSmoothScrollOffset() {
    return this._offset;
  }
  setSmoothScrollOffset(offset) {
    if (this.setScrollPosition(offset, true, true)) {
      this.updateLiftSizeAndPosition();
    }
  }
  getSmoothScrollStep() {
    return SmoothScroller.DEFAULT_SCROLL_STEP / this._scrollStep;
  }
};
