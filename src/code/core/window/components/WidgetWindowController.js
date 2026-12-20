var WidgetWindowController = class extends WindowController {
  static {
    __name(this, "WidgetWindowController");
  }
  _widgetFactory = null;
  _widgetType = "";
  _widget = null;
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    this._widgetFactory = s.getWidgetFactory();
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
  }
  dispose() {
    if (!this.disposed) {
      if (this._widget != null) {
        this._widget.dispose();
        this._widget = null;
      }
      this._widgetFactory = null;
      super.dispose();
    }
  }
  get properties() {
    let e = this._widget != null ? [...this._widget.properties] : [];
    e.unshift(this.createProperty(PropertyKeys.WIDGET_TYPE, this._widgetType));
    return [...super.properties, ...e];
  }
  set properties(e) {
    for (let t of e)
      if (t.key === PropertyKeys.WIDGET_TYPE) {
        let r = String(t.value);
        if (this._widgetType !== r || this._widget == null) {
          if (this._widget != null) {
            this.removeChildAt(0);
            this._widget.dispose();
          }
          this._widget = this._widgetFactory?.createWidget(r, this) ?? null;
          this._widgetType = r;
        }
        break;
      }
    if (this._widget != null) {
      this._widget.properties = e;
    }
    super.properties = e;
  }
  set color(e) {
    super.color = e;
    let t = [];
    this.groupChildrenWithTag(WindowController.TAG_COLORIZE, t, -1);
    for (let r of t) r.color = e;
  }
  get color() {
    return super.color;
  }
  get iterator() {
    return this._widget != null ? this._widget.iterator : EmptyIterator.INSTANCE;
  }
  get widget() {
    return this._widget;
  }
  get rootWindow() {
    return this.getChildAt(0);
  }
  set rootWindow(windowModel) {
    this.removeChildAt(0);
    if (windowModel != null) {
      this.addChild(windowModel);
      if (windowModel.tags.indexOf(WindowController.TAG_EXCLUDE) < 0) {
        windowModel.tags.push(WindowController.TAG_EXCLUDE);
      }
    }
  }
};
