var ScrollListPreset = class ScrollListPreset extends WiredUIPreset {
  static {
    __name(this, "ScrollListPreset");
  }
  static SCROLLBAR_WIDTH = 9;
  static SCROLLBAR_MARGIN = 3;
  _container;
  _elements;
  _center = false;
  _scrollParams;
  _resizeTimeout = null;
  _ignoreListeners = false;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(elements, scrollParams, center = false) {
    this._container = this._presetManager.createLayout("vertical_scroll_list_view");
    let palette = IlluminaWiredStyle.palette(this._presetWiredStyle.name);
    if (palette) {
      this._container.findChildByTag("_SCROLLBAR").style = palette.style;
    }
    this._center = center;
    this._scrollParams = scrollParams;
    this._container.spacing = this._presetWiredStyle.genericVerticalSpacing;
    this._elements = [];
    for (let element of elements) {
      this._elements.push(element);
      this._container.addListItem(element.window);
    }
    this._container.limits.minHeight = scrollParams.minHeight;
    this._container.limits.maxHeight = scrollParams.maxHeight;
    if (scrollParams.alwaysShowScrollbar) {
      this._container.autoHideScrollBar = true;
    }
    this._container.scrollableWindow.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onScrollableWindowResized);
  }
  get window() {
    return this._container;
  }
  set spacing(spacing) {
    this._container.spacing = spacing;
  }
  get spacing() {
    return this._container.spacing;
  }
  resizeChildrenToWidth(width) {
    let totalHeight = 0;
    totalHeight += this._container.spacing * (this._elements.length - 1);
    for (let element of this._elements) {
      element.resizeToWidth(width);
      totalHeight += element.window.height;
    }
    if (this._center)
      for (let element of this._elements)
        element.window.x = Math.trunc(width / 2) - Math.trunc(element.window.width / 2);
  }
  resizeToWidth(width) {
    this._ignoreListeners = true;
    super.resizeToWidth(width);
    let childrenWidth = width;
    let containerWidth = width;
    if (!this._scrollParams.alwaysShowScrollbar) {
      this.resizeChildrenToWidth(childrenWidth);
      this.fixHeight();
    }
    if (this._container.isScrollBarVisible) {
      childrenWidth = width - ScrollListPreset.SCROLLBAR_WIDTH - ScrollListPreset.SCROLLBAR_MARGIN;
      this.resizeChildrenToWidth(childrenWidth);
      containerWidth = width - ScrollListPreset.SCROLLBAR_MARGIN;
    }
    this._container.width = containerWidth;
    this.fixHeight();
    this._ignoreListeners = false;
  }
  scrollToTop() {
    this._container.stopSmoothScrolling();
    this._container.scrollV = 0;
  }
  set maxHeight(maxHeight) {
    if (this._container.limits.maxHeight !== maxHeight) {
      this._container.limits.maxHeight = maxHeight;
      this.resize();
    }
  }
  fixHeight() {
    this._container.height = Math.min(
      this._container.limits.maxHeight,
      Math.max(this._scrollParams.minHeight, this._container.scrollableRegion.height),
    );
  }
  onScrollableWindowResized = __name((...args) => {
    if (!(this._ignoreListeners || this.disposing || this._resizeTimeout !== null)) {
      this._resizeTimeout = setTimeout(() => {
        this._resizeTimeout = null;
        this.resize();
      }, 0);
    }
  }, "onScrollableWindowResized");
  set backgroundColor(color) {
    this._container.background = true;
    this._container.color = 4278190080 | color;
  }
  get childPresets() {
    return this._elements.slice();
  }
  dispose() {
    if (!this.disposed) {
      this._container.scrollableWindow.removeEventListener(
        WindowEvent.WINDOW_EVENT_RESIZED,
        this.onScrollableWindowResized,
      );
      if (this._resizeTimeout !== null) {
        clearTimeout(this._resizeTimeout);
      }
      this._resizeTimeout = null;
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._elements = null;
    }
  }
};
