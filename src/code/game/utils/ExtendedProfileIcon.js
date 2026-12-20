var ExtendedProfileIcon = class ExtendedProfileIcon {
  static {
    __name(this, "ExtendedProfileIcon");
  }
  static setup(window, callback) {
    let userInfoRegion = window.findChildByName("user_info_region");
    userInfoRegion?.addEventListener(WindowMouseEvent.OVER, ExtendedProfileIcon.onUserInfoMouseOverBound);
    userInfoRegion?.addEventListener(WindowMouseEvent.OUT, ExtendedProfileIcon.onUserInfoMouseOutBound);
    userInfoRegion?.addEventListener(WindowMouseEvent.CLICK, callback);
  }
  static setUserInfoState(over, window) {
    let iconEyeOff = window.findChildByName("icon_eye_off");
    let iconEyeOver = window.findChildByName("icon_eye_over");
    if (iconEyeOff) {
      iconEyeOff.visible = !over;
    }
    if (iconEyeOver) {
      iconEyeOver.visible = over;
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
  static onUserInfoMouseOver = __name((event) => {
    let target = event.target;
    if (target != null) {
      ExtendedProfileIcon.setUserInfoState(true, target);
    }
  }, "onUserInfoMouseOver");
  static onUserInfoMouseOut = __name((event) => {
    let target = event.target;
    if (target != null) {
      ExtendedProfileIcon.setUserInfoState(false, target);
    }
  }, "onUserInfoMouseOut");
  static onUserInfoMouseOverBound = __name((...args) => {
    ExtendedProfileIcon.onUserInfoMouseOver(args[0]);
  }, "onUserInfoMouseOverBound");
  static onUserInfoMouseOutBound = __name((...args) => {
    ExtendedProfileIcon.onUserInfoMouseOut(args[0]);
  }, "onUserInfoMouseOutBound");
};
