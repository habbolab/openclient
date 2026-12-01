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
  buttonEventProcBound = __name((e, t) => {
    this.buttonEventProc(e, t);
  }, "buttonEventProcBound");
  constructor(e) {
    super(e);
  }
  dispose() {
    this._buttons = null;
    super.dispose();
  }
  showButtonGrid(e, t = true) {
    let r = this._buttons?.getListItemByName(e);
    if (r != null) {
      r.visible = t;
      for (let a = 0; a < r.numGridItems; a++) {
        let o = r.getGridItemAt(a)?.findChildByTag("icon");
        if (o != null) {
          this.setImageAsset(o, o.name, true);
        }
      }
    }
  }
  showButton(e, t = true, r = true, a = false, s = false) {
    let o = this._buttons?.getListItemByName(e);
    if (o == null) return;
    o.visible = t;
    let d = o.getChildByName("button");
    let c = r || a;
    if (c) {
      d?.enable();
    } else {
      d?.disable();
    }
    let f = d?.getChildByName("label");
    if (f != null) {
      f.textColor = c && !a ? ContextInfoView.LINK_COLOR_ENABLED : ContextInfoView.LINK_COLOR_DISABLED;
    }
    let l = d?.getChildByName("icon");
    if (l != null && f != null) {
      l.color = c ? ContextInfoView.ICON_COLOR_ENABLED : ContextInfoView.ICON_COLOR_DISABLED;
      if (l.tags.indexOf(ButtonMenuView.ICON_ARROW_LEFT) > -1) {
        l.x = f.x + (f.width - f.textWidth) / 2 - l.width - ButtonMenuView.ICON_MARGIN;
      }
      if (l.tags.indexOf(ButtonMenuView.ICON_ARROW_RIGHT) > -1) {
        l.x = f.x + (f.width + f.textWidth) / 2 + ButtonMenuView.ICON_MARGIN;
      }
      l.visible = a || s;
    }
    if (a) {
      let _ = d?.getChildByName(ButtonMenuView.ICON_VIP);
      if (_ != null) {
        _.visible = true;
      }
    }
    let b = d?.getChildByName(ButtonMenuView.ICON_DUCKET);
    if (b != null) {
      b.visible = s;
    }
  }
  buttonEventProc(e, t) {
    if (!(this.disposed || this._window?.disposed !== false)) {
      if (e.type === WindowMouseEvent.OVER) {
        if (t.name === "button") {
          t.color =
            t.tags.indexOf("moderate") > -1
              ? ContextInfoView.BUTTON_COLOR_HOVER_MODERATE
              : ContextInfoView.BUTTON_COLOR_HOVER;
        } else {
          if (t.tags.indexOf("link") > -1) {
            if (t.tags.indexOf("actions") > -1) {
              if (t.getChildAt(0)) {
                t.getChildAt(0).textColor = ContextInfoView.LINK_COLOR_ACTIONS_HOVER;
              }
            } else {
              if (t.tags.indexOf("moderate") > -1) {
                t.getChildAt(0).textColor = ButtonMenuView.LINK_COLOR_MODERATE_HOVER;
              }
            }
          }
        }
        if (t.name === "profile_link") {
          let r = t.findChildByName("name");
          if (r != null) {
            r.textColor = ContextInfoView.LINK_COLOR_ACTIONS_HOVER;
          }
        }
      } else if (
        e.type === WindowMouseEvent.OUT &&
        (t.name === "button"
          ? (t.color = ContextInfoView.BUTTON_COLOR_DEFAULT)
          : t.tags.indexOf("link") > -1 &&
            (t.tags.indexOf("actions") > -1
              ? (t.getChildAt(0).textColor = ContextInfoView.LINK_COLOR_ACTIONS_DEFAULT)
              : t.tags.indexOf("moderate") > -1 &&
                (t.getChildAt(0).textColor = ButtonMenuView.LINK_COLOR_MODERATE_DEFAULT)),
        t.name === "profile_link")
      ) {
        let r = t.findChildByName("name");
        if (r != null) {
          r.textColor = ContextInfoView.LINK_COLOR_ACTIONS_DEFAULT;
        }
      }
    }
  }
};
