var GenericWidget = class GenericWidget {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "GenericWidget");
  }
  _container = null;
  _slot = 0;
  _configurationCode = "";
  _elements = new HabboMap();
  set slot(slot) {
    this._slot = slot;
  }
  get configurationCode() {
    return this._configurationCode;
  }
  set configurationCode(configurationCode) {
    this._configurationCode = configurationCode;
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
  set settings(commonWidgetSettings) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, commonWidgetSettings);
  }
  disable() {
    for (let e of this._elements.getValues())
      if ("disable" in e) {
        e.disable();
      }
  }
  configureContentColumn() {
    if (this._landingView == null || this._container == null) return;
    let conf = GenericWidget.getConf(this._landingView, this._slot, this._configurationCode, "conf");
    if (conf == null || conf === "") return;
    let childByName = this._container.findChildByName("content_container");
    if (childByName != null)
      for (let r of conf.split(";")) {
        let a = r.split(",");
        let s = a[0] ?? "";
        let handler = GenericWidgetElementType.createHandler(s);
        let d = handler != null && "layoutName" in handler ? handler.layoutName : `element_${s}`;
        let c = null;
        try {
          c = this._landingView.getXmlWindow(d);
        } catch {
          return;
        }
        if (c == null) return;
        if (handler != null) {
          handler.initialize(this._landingView, c, a, this);
          this._elements.add(s, handler);
        }
        if (handler != null && "isFloating" in handler && handler.isFloating(GenericWidget.isWideSlot(this._slot))) {
          if (handler instanceof TitleElementHandler) {
            c.width = GenericWidget.isWideSlot(this._slot)
              ? this._landingView.dynamicLayoutLeftPaneWidth
              : this._landingView.dynamicLayoutRightPaneWidth;
          }
          this._container.addChild(c);
        } else {
          childByName.addListItem(c);
        }
      }
  }
  static configureLayout(landingView, t, r, a) {
    let conf = this.getConf(landingView, t, r, "layout");
    let childByName = a.findChildByName("bitmap");
    let childByName2 = a.findChildByName("content_container");
    if (childByName2 != null) {
      childByName2.x = this.isWideSlot(t) ? DynamicLayoutManager.CONTENT_AREA_START_X : 0;
      a.width = this.isWideSlot(t) ? landingView.dynamicLayoutLeftPaneWidth : landingView.dynamicLayoutRightPaneWidth;
      for (let c of conf.split(";")) {
        let [f, l] = c.split(",");
        switch (f) {
          case "bitmap.uri":
            if (childByName != null) {
              childByName.assetUri = l;
            }
            break;
          case "bitmap.width":
            if (childByName != null) {
              childByName.width = Number.parseInt(l);
            }
            break;
          case "bitmap.height":
            if (childByName != null) {
              childByName.height = Number.parseInt(l);
            }
            break;
          case "bitmap.x":
            if (childByName != null) {
              childByName.x = Number.parseInt(l);
            }
            break;
          case "bitmap.y":
            if (childByName != null) {
              childByName.y = Number.parseInt(l);
            }
            break;
          case "content.x":
            childByName2.x = Number.parseInt(l);
            break;
          case "content.y":
            childByName2.y = Number.parseInt(l);
            break;
          case "content.width":
            childByName2.width = Number.parseInt(l);
            break;
          case "container.height":
            a.height = Math.max(Number.parseInt(l), a.height);
            break;
        }
      }
    }
  }
  static getConf(landingView, t, r, a) {
    let s = r != null && r !== "" ? `landing.view.${r}.${a}` : `landing.view.dynamic.slot.${t}.${a}`;
    return landingView.getProperty(s);
  }
  static isWideSlot(e) {
    return e !== 3 && e !== 5;
  }
};
