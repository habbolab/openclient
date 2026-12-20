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
  _rfe78b61691549d = null;
  _ignoreListeners = false;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, scrollParams, center = false) {
    this._container = this._presetManager.createLayout("vertical_scroll_list_view");
    this._center = center;
    this._scrollParams = scrollParams;
    this._container.spacing = this._presetWiredStyle.genericVerticalSpacing;
    this._elements = [];
    for (let a of e) {
      this._elements.push(a);
      this._container.addListItem(a.window);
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
  set spacing(e) {
    this._container.spacing = e;
  }
  get spacing() {
    return this._container.spacing;
  }
  resizeChildrenToWidth(e) {
    let t = 0;
    t += this._container.spacing * (this._elements.length - 1);
    for (let r of this._elements) {
      r.resizeToWidth(e);
      t += r.window.height;
    }
    if (this._center) for (let r of this._elements) r.window.x = Math.trunc(e / 2) - Math.trunc(r.window.width / 2);
  }
  resizeToWidth(e) {
    this._ignoreListeners = true;
    super.resizeToWidth(e);
    let t = e;
    let r = e;
    if (!this._scrollParams.alwaysShowScrollbar) {
      this.resizeChildrenToWidth(t);
      this.fixHeight();
    }
    if (this._container.isScrollBarVisible) {
      t = e - ScrollListPreset.SCROLLBAR_WIDTH - ScrollListPreset.SCROLLBAR_MARGIN;
      this.resizeChildrenToWidth(t);
      r = e - ScrollListPreset.SCROLLBAR_MARGIN;
    }
    this._container.width = r;
    this.fixHeight();
    this._ignoreListeners = false;
  }
  fixHeight() {
    this._container.height = Math.min(
      this._scrollParams.maxHeight,
      Math.max(this._scrollParams.minHeight, this._container.scrollableRegion.height),
    );
  }
  onScrollableWindowResized = __name((...e) => {
    if (!(this._ignoreListeners || this.disposing || this._rfe78b61691549d !== null)) {
      this._rfe78b61691549d = setTimeout(() => {
        this._rfe78b61691549d = null;
        this.resize();
      }, 0);
    }
  }, "onScrollableWindowResized");
  set backgroundColor(e) {
    this._container.background = true;
    this._container.color = 4278190080 | e;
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
      if (this._rfe78b61691549d !== null) {
        clearTimeout(this._rfe78b61691549d);
      }
      this._rfe78b61691549d = null;
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._elements = null;
    }
  }
};
