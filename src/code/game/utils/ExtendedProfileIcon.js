var ExtendedProfileIcon = class ExtendedProfileIcon {
  static {
    __name(this, "ExtendedProfileIcon");
  }
  static setup(e, t) {
    let r = e.findChildByName("user_info_region");
    r?.addEventListener(WindowMouseEvent.OVER, ExtendedProfileIcon.onUserInfoMouseOverBound);
    r?.addEventListener(WindowMouseEvent.OUT, ExtendedProfileIcon.onUserInfoMouseOutBound);
    r?.addEventListener(WindowMouseEvent.CLICK, t);
  }
  static setUserInfoState(e, t) {
    let r = t.findChildByName("icon_eye_off");
    let a = t.findChildByName("icon_eye_over");
    if (r) {
      r.visible = !e;
    }
    if (a) {
      a.visible = e;
    }
  }
  static onEntry(e, t) {
    let r = t.parent;
    if (r != null) {
      if (e.type === WindowMouseEvent.OVER) {
        ExtendedProfileIcon.setUserInfoState(true, r);
      } else {
        if (e.type === WindowMouseEvent.OUT) {
          ExtendedProfileIcon.setUserInfoState(false, r);
        }
      }
    }
  }
  static onUserInfoMouseOver = __name((e) => {
    let t = e.target;
    if (t != null) {
      ExtendedProfileIcon.setUserInfoState(true, t);
    }
  }, "onUserInfoMouseOver");
  static onUserInfoMouseOut = __name((e) => {
    let t = e.target;
    if (t != null) {
      ExtendedProfileIcon.setUserInfoState(false, t);
    }
  }, "onUserInfoMouseOut");
  static onUserInfoMouseOverBound = __name((...e) => {
    ExtendedProfileIcon.onUserInfoMouseOver(e[0]);
  }, "onUserInfoMouseOverBound");
  static onUserInfoMouseOutBound = __name((...e) => {
    ExtendedProfileIcon.onUserInfoMouseOut(e[0]);
  }, "onUserInfoMouseOutBound");
};
