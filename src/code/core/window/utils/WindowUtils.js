var WindowUtils = class {
  static {
    __name(this, "WindowUtils");
  }
  static disableButton(e, t) {
    if (t) {
      e.disable();
    } else {
      e.enable();
    }
  }
  static getBlend(e) {
    return this.isBackgroundController(e) ? ((e.color >>> 24) & 255) / 255 : e.blend;
  }
  static setBlend(e, t) {
    if (this.isBackgroundController(e)) {
      let r = Math.max(0, Math.min(255, Math.trunc(t * 255)));
      e.color = (e.color & 16777215) | (r << 24);
      return;
    }
    e.blend = t;
  }
  static disableSection(e, t = true, r = 0.5) {
    if (e.tags.indexOf("DO_NOT_DISABLE") !== -1) return;
    let a = -1;
    for (let c of e.tags)
      if (c.startsWith("BLEND=")) {
        a = Number(c.substring(6));
      }
    if (a === -1) {
      a = this.getBlend(e);
      let c = `BLEND=${a}`;
      if (e.tags.indexOf(c) === -1) {
        e.tags.push(c);
      }
    }
    let s = t && e.tags.indexOf("INVIS_ON_DISABLE") !== -1 ? 0 : t ? a * r : a;
    let o = e.tags.indexOf("#icon") !== -1;
    let d = !e.getParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
    if (!this.isEnableableWindow(e))
      if (this.isWindowContainer(e) || this.isItemListWindow(e) || this.isSelectorWindow(e)) {
        if (this.hasChildren(e)) for (let c of e.children) this.disableSection(c, t, d ? 1 : r);
        else if (this.isWindowContainer(e))
          for (let c = 0; c < e.numChildren; c++) {
            let f = e.getChildAt(c);
            if (f != null) {
              this.disableSection(f, t, d ? 1 : r);
            }
          }
        if (this.hasBackgroundProperty(e) || this.isBackgroundController(e) || d) {
          this.setBlend(e, s);
        }
      } else if (!o && !this.isEnableableWindow(e)) {
        this.setBlend(e, s);
      }
    if (t) {
      e.disable();
    } else {
      e.enable();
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
