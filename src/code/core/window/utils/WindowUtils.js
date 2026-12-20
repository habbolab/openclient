var WindowUtils = class {
  static {
    __name(this, "WindowUtils");
  }
  static disableButton(windowModel, disabled) {
    if (disabled) {
      windowModel.disable();
    } else {
      windowModel.enable();
    }
  }
  static getBlend(windowModel) {
    return this.isBackgroundController(windowModel) ? ((windowModel.color >>> 24) & 255) / 255 : windowModel.blend;
  }
  static setBlend(windowModel, blend) {
    if (this.isBackgroundController(windowModel)) {
      let alpha = Math.max(0, Math.min(255, Math.trunc(blend * 255)));
      windowModel.color = (windowModel.color & 16777215) | (alpha << 24);
      return;
    }
    windowModel.blend = blend;
  }
  static disableSection(windowModel, disable = true, disabledBlend = 0.5) {
    if (windowModel.tags.indexOf("DO_NOT_DISABLE") !== -1) return;
    let originalBlend = -1;
    for (let tag of windowModel.tags)
      if (tag.startsWith("BLEND=")) {
        originalBlend = Number(tag.substring(6));
      }
    if (originalBlend === -1) {
      originalBlend = this.getBlend(windowModel);
      let blendTag = `BLEND=${originalBlend}`;
      if (windowModel.tags.indexOf(blendTag) === -1) {
        windowModel.tags.push(blendTag);
      }
    }
    let targetBlend =
      disable && windowModel.tags.indexOf("INVIS_ON_DISABLE") !== -1
        ? 0
        : disable
          ? originalBlend * disabledBlend
          : originalBlend;
    let isIcon = windowModel.tags.indexOf("#icon") !== -1;
    let hasOwnGraphicContext = !windowModel.getParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
    if (!this.isEnableableWindow(windowModel))
      if (
        this.isWindowContainer(windowModel) ||
        this.isItemListWindow(windowModel) ||
        this.isSelectorWindow(windowModel)
      ) {
        if (this.hasChildren(windowModel))
          for (let child of windowModel.children)
            this.disableSection(child, disable, hasOwnGraphicContext ? 1 : disabledBlend);
        else if (this.isWindowContainer(windowModel))
          for (let i = 0; i < windowModel.numChildren; i++) {
            let child = windowModel.getChildAt(i);
            if (child != null) {
              this.disableSection(child, disable, hasOwnGraphicContext ? 1 : disabledBlend);
            }
          }
        if (
          this.hasBackgroundProperty(windowModel) ||
          this.isBackgroundController(windowModel) ||
          hasOwnGraphicContext
        ) {
          this.setBlend(windowModel, targetBlend);
        }
      } else if (!isIcon && !this.isEnableableWindow(windowModel)) {
        this.setBlend(windowModel, targetBlend);
      }
    if (disable) {
      windowModel.disable();
    } else {
      windowModel.enable();
    }
  }
  static hasChildren(windowModel) {
    return Array.isArray(windowModel.children);
  }
  static isWindowContainer(windowModel) {
    return windowModel instanceof ContainerController || windowModel instanceof TabContainerButtonController;
  }
  static isBackgroundController(windowModel) {
    return windowModel instanceof BackgroundController;
  }
  static hasBackgroundProperty(windowModel) {
    return windowModel instanceof BorderController;
  }
  static isEnableableWindow(windowModel) {
    return windowModel instanceof ButtonController;
  }
  static isItemListWindow(windowModel) {
    return windowModel instanceof ItemListController;
  }
  static isSelectorWindow(windowModel) {
    return windowModel instanceof SelectorController;
  }
};
