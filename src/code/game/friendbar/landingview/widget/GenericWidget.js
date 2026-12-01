var GenericWidget = class GenericWidget {
  constructor(e) {
    this._landingView = e;
  }
  static {
    __name(this, "GenericWidget");
  }
  _container = null;
  _slot = 0;
  _configurationCode = "";
  _elements = new HabboMap();
  set slot(e) {
    this._slot = e;
  }
  get configurationCode() {
    return this._configurationCode;
  }
  set configurationCode(e) {
    this._configurationCode = e;
  }
  get container() {
    return this._container;
  }
  get disposed() {
    return this._landingView == null;
  }
  dispose() {
    this._landingView = null;
    this._container = null;
    for (let e of this._elements.getValues())
      if (e.dispose != null) {
        e.dispose();
      }
    this._elements.dispose();
  }
  initialize() {
    this._container = this._landingView?.getXmlWindow("generic_widget");
    this.configureContentColumn();
    if (this._landingView != null && this._container != null) {
      GenericWidget.configureLayout(this._landingView, this._slot, this._configurationCode, this._container);
    }
  }
  getElementByName(e) {
    return this._elements.getValue(e) ?? null;
  }
  refresh() {
    for (let e of this._elements.getValues()) e.refresh();
  }
  set settings(e) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, e);
  }
  disable() {
    for (let e of this._elements.getValues())
      if ("disable" in e) {
        e.disable();
      }
  }
  configureContentColumn() {
    if (this._landingView == null || this._container == null) return;
    let e = GenericWidget.getConf(this._landingView, this._slot, this._configurationCode, "conf");
    if (e == null || e === "") return;
    let t = this._container.findChildByName("content_container");
    if (t != null)
      for (let r of e.split(";")) {
        let a = r.split(",");
        let s = a[0] ?? "";
        let o = GenericWidgetElementType.createHandler(s);
        let d = o != null && "layoutName" in o ? o.layoutName : `element_${s}`;
        let c = null;
        try {
          c = this._landingView.getXmlWindow(d);
        } catch {
          return;
        }
        if (c == null) return;
        if (o != null) {
          o.initialize(this._landingView, c, a, this);
          this._elements.add(s, o);
        }
        if (o != null && "isFloating" in o && o.isFloating(GenericWidget.isWideSlot(this._slot))) {
          if (o instanceof TitleElementHandler) {
            c.width = GenericWidget.isWideSlot(this._slot)
              ? this._landingView.dynamicLayoutLeftPaneWidth
              : this._landingView.dynamicLayoutRightPaneWidth;
          }
          this._container.addChild(c);
        } else {
          t.addListItem(c);
        }
      }
  }
  static configureLayout(e, t, r, a) {
    let s = this.getConf(e, t, r, "layout");
    let o = a.findChildByName("bitmap");
    let d = a.findChildByName("content_container");
    if (d != null) {
      d.x = this.isWideSlot(t) ? DynamicLayoutManager.CONTENT_AREA_START_X : 0;
      a.width = this.isWideSlot(t) ? e.dynamicLayoutLeftPaneWidth : e.dynamicLayoutRightPaneWidth;
      for (let c of s.split(";")) {
        let [f, l] = c.split(",");
        switch (f) {
          case "bitmap.uri":
            if (o != null) {
              o.assetUri = l;
            }
            break;
          case "bitmap.width":
            if (o != null) {
              o.width = Number.parseInt(l);
            }
            break;
          case "bitmap.height":
            if (o != null) {
              o.height = Number.parseInt(l);
            }
            break;
          case "bitmap.x":
            if (o != null) {
              o.x = Number.parseInt(l);
            }
            break;
          case "bitmap.y":
            if (o != null) {
              o.y = Number.parseInt(l);
            }
            break;
          case "content.x":
            d.x = Number.parseInt(l);
            break;
          case "content.y":
            d.y = Number.parseInt(l);
            break;
          case "content.width":
            d.width = Number.parseInt(l);
            break;
          case "container.height":
            a.height = Math.max(Number.parseInt(l), a.height);
            break;
        }
      }
    }
  }
  static getConf(e, t, r, a) {
    let s = r != null && r !== "" ? `landing.view.${r}.${a}` : `landing.view.dynamic.slot.${t}.${a}`;
    return e.getProperty(s);
  }
  static isWideSlot(e) {
    return e !== 3 && e !== 5;
  }
};
