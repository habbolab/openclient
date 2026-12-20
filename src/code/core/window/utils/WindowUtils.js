var WindowUtils = class {
  static {
    __name(this, "WindowUtils");
  }
  static disableButton(windowModel, t) {
    if (t) {
      windowModel.disable();
    } else {
      windowModel.enable();
    }
  }
  static getBlend(windowModel) {
    return this.isBackgroundController(windowModel) ? ((windowModel.color >>> 24) & 255) / 255 : windowModel.blend;
  }
  static setBlend(windowModel, t) {
    if (this.isBackgroundController(windowModel)) {
      let r = Math.max(0, Math.min(255, Math.trunc(t * 255)));
      windowModel.color = (windowModel.color & 16777215) | (r << 24);
      return;
    }
    windowModel.blend = t;
  }
  static disableSection(windowModel, t = true, r = 0.5) {
    if (windowModel.tags.indexOf("DO_NOT_DISABLE") !== -1) return;
    let a = -1;
    for (let c of windowModel.tags)
      if (c.startsWith("BLEND=")) {
        a = Number(c.substring(6));
      }
    if (a === -1) {
      a = this.getBlend(windowModel);
      let c = `BLEND=${a}`;
      if (windowModel.tags.indexOf(c) === -1) {
        windowModel.tags.push(c);
      }
    }
    let s = t && windowModel.tags.indexOf("INVIS_ON_DISABLE") !== -1 ? 0 : t ? a * r : a;
    let o = windowModel.tags.indexOf("#icon") !== -1;
    let d = !windowModel.getParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
    if (!this.isEnableableWindow(windowModel))
      if (
        this.isWindowContainer(windowModel) ||
        this.isItemListWindow(windowModel) ||
        this.isSelectorWindow(windowModel)
      ) {
        if (this.hasChildren(windowModel)) for (let c of windowModel.children) this.disableSection(c, t, d ? 1 : r);
        else if (this.isWindowContainer(windowModel))
          for (let i = 0; i < windowModel.numChildren; i++) {
            let f = windowModel.getChildAt(i);
            if (f != null) {
              this.disableSection(f, t, d ? 1 : r);
            }
          }
        if (this.hasBackgroundProperty(windowModel) || this.isBackgroundController(windowModel) || d) {
          this.setBlend(windowModel, s);
        }
      } else if (!o && !this.isEnableableWindow(windowModel)) {
        this.setBlend(windowModel, s);
      }
    if (t) {
      windowModel.disable();
    } else {
      windowModel.enable();
    }
  }
  static hasChildren(e) {
    return Array.isArray(e.children);
  }
  static isWindowContainer(e) {
    return e instanceof ContainerController || e instanceof TabContainerButtonController;
  }
  static isBackgroundController(e) {
    return e instanceof BackgroundController;
  }
  static hasBackgroundProperty(e) {
    return e instanceof BorderController;
  }
  static isEnableableWindow(e) {
    return e instanceof ButtonController;
  }
  static isItemListWindow(e) {
    return e instanceof ItemListController;
  }
  static isSelectorWindow(e) {
    return e instanceof SelectorController;
  }
};
