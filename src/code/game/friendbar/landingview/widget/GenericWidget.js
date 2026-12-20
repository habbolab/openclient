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
    for (let element of this._elements.getValues())
      if (element.dispose != null) {
        element.dispose();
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
  getElementByName(name) {
    return this._elements.getValue(name) ?? null;
  }
  refresh() {
    for (let element of this._elements.getValues()) element.refresh();
  }
  set settings(commonWidgetSettings) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, commonWidgetSettings);
  }
  disable() {
    for (let element of this._elements.getValues())
      if ("disable" in element) {
        element.disable();
      }
  }
  configureContentColumn() {
    if (this._landingView == null || this._container == null) return;
    let conf = GenericWidget.getConf(this._landingView, this._slot, this._configurationCode, "conf");
    if (conf == null || conf === "") return;
    let childByName = this._container.findChildByName("content_container");
    if (childByName != null)
      for (let elementConf of conf.split(";")) {
        let parts = elementConf.split(",");
        let elementType = parts[0] ?? "";
        let handler = GenericWidgetElementType.createHandler(elementType);
        let layoutName = handler != null && "layoutName" in handler ? handler.layoutName : `element_${elementType}`;
        let elementWindow = null;
        try {
          elementWindow = this._landingView.getXmlWindow(layoutName);
        } catch {
          return;
        }
        if (elementWindow == null) return;
        if (handler != null) {
          handler.initialize(this._landingView, elementWindow, parts, this);
          this._elements.add(elementType, handler);
        }
        if (handler != null && "isFloating" in handler && handler.isFloating(GenericWidget.isWideSlot(this._slot))) {
          if (handler instanceof TitleElementHandler) {
            elementWindow.width = GenericWidget.isWideSlot(this._slot)
              ? this._landingView.dynamicLayoutLeftPaneWidth
              : this._landingView.dynamicLayoutRightPaneWidth;
          }
          this._container.addChild(elementWindow);
        } else {
          childByName.addListItem(elementWindow);
        }
      }
  }
  static configureLayout(landingView, slot, configurationCode, container) {
    let conf = this.getConf(landingView, slot, configurationCode, "layout");
    let childByName = container.findChildByName("bitmap");
    let childByName2 = container.findChildByName("content_container");
    if (childByName2 != null) {
      childByName2.x = this.isWideSlot(slot) ? DynamicLayoutManager.CONTENT_AREA_START_X : 0;
      container.width = this.isWideSlot(slot)
        ? landingView.dynamicLayoutLeftPaneWidth
        : landingView.dynamicLayoutRightPaneWidth;
      for (let entry of conf.split(";")) {
        let [key, value] = entry.split(",");
        switch (key) {
          case "bitmap.uri":
            if (childByName != null) {
              childByName.assetUri = value;
            }
            break;
          case "bitmap.width":
            if (childByName != null) {
              childByName.width = Number.parseInt(value);
            }
            break;
          case "bitmap.height":
            if (childByName != null) {
              childByName.height = Number.parseInt(value);
            }
            break;
          case "bitmap.x":
            if (childByName != null) {
              childByName.x = Number.parseInt(value);
            }
            break;
          case "bitmap.y":
            if (childByName != null) {
              childByName.y = Number.parseInt(value);
            }
            break;
          case "content.x":
            childByName2.x = Number.parseInt(value);
            break;
          case "content.y":
            childByName2.y = Number.parseInt(value);
            break;
          case "content.width":
            childByName2.width = Number.parseInt(value);
            break;
          case "container.height":
            container.height = Math.max(Number.parseInt(value), container.height);
            break;
        }
      }
    }
  }
  static getConf(landingView, slot, configurationCode, suffix) {
    let key =
      configurationCode != null && configurationCode !== ""
        ? `landing.view.${configurationCode}.${suffix}`
        : `landing.view.dynamic.slot.${slot}.${suffix}`;
    return landingView.getProperty(key);
  }
  static isWideSlot(slot) {
    return slot !== 3 && slot !== 5;
  }
};
