var ExtendedProfileIcon = class ExtendedProfileIcon {
  static {
    __name(this, "ExtendedProfileIcon");
  }
  static setup(window, callback) {
    let childByName = window.findChildByName("user_info_region");
    childByName?.addEventListener(WindowMouseEvent.OVER, ExtendedProfileIcon.onUserInfoMouseOverBound);
    childByName?.addEventListener(WindowMouseEvent.OUT, ExtendedProfileIcon.onUserInfoMouseOutBound);
    childByName?.addEventListener(WindowMouseEvent.CLICK, callback);
  }
  static setUserInfoState(over, window) {
    let childByName = window.findChildByName("icon_eye_off");
    let childByName2 = window.findChildByName("icon_eye_over");
    if (childByName) {
      childByName.visible = !over;
    }
    if (childByName2) {
      childByName2.visible = over;
    }
  }
  static onEntry(windowEvent, windowModel) {
    let parent = windowModel.parent;
    if (parent != null) {
      if (windowEvent.type === WindowMouseEvent.OVER) {
        ExtendedProfileIcon.setUserInfoState(true, parent);
      } else {
        if (windowEvent.type === WindowMouseEvent.OUT) {
          ExtendedProfileIcon.setUserInfoState(false, parent);
        }
      }
    }
  }
  static onUserInfoMouseOver = __name((e) => {
    let target = e.target;
    if (target != null) {
      ExtendedProfileIcon.setUserInfoState(true, target);
    }
  }, "onUserInfoMouseOver");
  static onUserInfoMouseOut = __name((e) => {
    let target = e.target;
    if (target != null) {
      ExtendedProfileIcon.setUserInfoState(false, target);
    }
  }, "onUserInfoMouseOut");
  static onUserInfoMouseOverBound = __name((...e) => {
    ExtendedProfileIcon.onUserInfoMouseOver(e[0]);
  }, "onUserInfoMouseOverBound");
  static onUserInfoMouseOutBound = __name((...e) => {
    ExtendedProfileIcon.onUserInfoMouseOut(e[0]);
  }, "onUserInfoMouseOutBound");
};
