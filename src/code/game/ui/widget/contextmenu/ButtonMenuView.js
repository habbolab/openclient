var ButtonMenuView = class ButtonMenuView extends ContextInfoView {
  static {
    __name(this, "ButtonMenuView");
  }
  static ICON_MARGIN = 8;
  static LINK_COLOR_MODERATE_DEFAULT = 16744755;
  static LINK_COLOR_MODERATE_HOVER = 16756591;
  static ICON_VIP = "icon_vip";
  static ICON_DUCKET = "icon_ducket";
  static ICON_ARROW_LEFT = "arrow_left";
  static ICON_ARROW_RIGHT = "arrow_right";
  _buttons = null;
  buttonEventProcBound = __name((windowEvent, windowModel) => {
    this.buttonEventProc(windowEvent, windowModel);
  }, "buttonEventProcBound");
  constructor(unknownIHabboUiWidgetContextmenu1) {
    super(unknownIHabboUiWidgetContextmenu1);
  }
  dispose() {
    this._buttons = null;
    super.dispose();
  }
  showButtonGrid(name, visible = true) {
    let listItemByName = this._buttons?.getListItemByName(name);
    if (listItemByName != null) {
      listItemByName.visible = visible;
      for (let i = 0; i < listItemByName.numGridItems; i++) {
        let icon = listItemByName.getGridItemAt(i)?.findChildByTag("icon");
        if (icon != null) {
          this.setImageAsset(icon, icon.name, true);
        }
      }
    }
  }
  showButton(name, visible = true, enabled = true, showVipIcon = false, showDucketIcon = false) {
    let listItemByName = this._buttons?.getListItemByName(name);
    if (listItemByName == null) return;
    listItemByName.visible = visible;
    let button = listItemByName.getChildByName("button");
    let isEnabled = enabled || showVipIcon;
    if (isEnabled) {
      button?.enable();
    } else {
      button?.disable();
    }
    let label = button?.getChildByName("label");
    if (label != null) {
      label.textColor =
        isEnabled && !showVipIcon ? ContextInfoView.LINK_COLOR_ENABLED : ContextInfoView.LINK_COLOR_DISABLED;
    }
    let icon = button?.getChildByName("icon");
    if (icon != null && label != null) {
      icon.color = isEnabled ? ContextInfoView.ICON_COLOR_ENABLED : ContextInfoView.ICON_COLOR_DISABLED;
      if (icon.tags.indexOf(ButtonMenuView.ICON_ARROW_LEFT) > -1) {
        icon.x = label.x + (label.width - label.textWidth) / 2 - icon.width - ButtonMenuView.ICON_MARGIN;
      }
      if (icon.tags.indexOf(ButtonMenuView.ICON_ARROW_RIGHT) > -1) {
        icon.x = label.x + (label.width + label.textWidth) / 2 + ButtonMenuView.ICON_MARGIN;
      }
      icon.visible = showVipIcon || showDucketIcon;
    }
    if (showVipIcon) {
      let childByName2 = button?.getChildByName(ButtonMenuView.ICON_VIP);
      if (childByName2 != null) {
        childByName2.visible = true;
      }
    }
    let ducketIcon = button?.getChildByName(ButtonMenuView.ICON_DUCKET);
    if (ducketIcon != null) {
      ducketIcon.visible = showDucketIcon;
    }
  }
  buttonEventProc(windowEvent, windowModel) {
    if (!(this.disposed || this._window?.disposed !== false)) {
      if (windowEvent.type === WindowMouseEvent.OVER) {
        if (windowModel.name === "button") {
          windowModel.color =
            windowModel.tags.indexOf("moderate") > -1
              ? ContextInfoView.BUTTON_COLOR_HOVER_MODERATE
              : ContextInfoView.BUTTON_COLOR_HOVER;
        } else {
          if (windowModel.tags.indexOf("link") > -1) {
            if (windowModel.tags.indexOf("actions") > -1) {
              if (windowModel.getChildAt(0)) {
                windowModel.getChildAt(0).textColor = ContextInfoView.LINK_COLOR_ACTIONS_HOVER;
              }
            } else {
              if (windowModel.tags.indexOf("moderate") > -1) {
                windowModel.getChildAt(0).textColor = ButtonMenuView.LINK_COLOR_MODERATE_HOVER;
              }
            }
          }
        }
        if (windowModel.name === "profile_link") {
          let name = windowModel.findChildByName("name");
          if (name != null) {
            name.textColor = ContextInfoView.LINK_COLOR_ACTIONS_HOVER;
          }
        }
      } else if (
        windowEvent.type === WindowMouseEvent.OUT &&
        (windowModel.name === "button"
          ? (windowModel.color = ContextInfoView.BUTTON_COLOR_DEFAULT)
          : windowModel.tags.indexOf("link") > -1 &&
            (windowModel.tags.indexOf("actions") > -1
              ? (windowModel.getChildAt(0).textColor = ContextInfoView.LINK_COLOR_ACTIONS_DEFAULT)
              : windowModel.tags.indexOf("moderate") > -1 &&
                (windowModel.getChildAt(0).textColor = ButtonMenuView.LINK_COLOR_MODERATE_DEFAULT)),
        windowModel.name === "profile_link")
      ) {
        let name = windowModel.findChildByName("name");
        if (name != null) {
          name.textColor = ContextInfoView.LINK_COLOR_ACTIONS_DEFAULT;
        }
      }
    }
  }
};
