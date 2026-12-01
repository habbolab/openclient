var MeMenuDanceView = class {
  static {
    __name(this, "MeMenuDanceView");
  }
  _widget = null;
  _window = null;
  init(e, t) {
    this._widget = e;
    this.createWindow(t);
  }
  dispose() {
    this._widget = null;
    this._window?.dispose();
    this._window = null;
  }
  get window() {
    return this._window;
  }
  updateUnseenItemCount(e, t) {}
  createWindow(e) {
    let r = this._widget?.assets?.getAssetByName("memenu_dance");
    if (r != null) {
      this._window = this._widget?.windowManager?.buildFromXML(r.content);
    }
    if (this._window == null) throw new Error("Failed to construct dance view window from XML!");
    this._window.name = e;
    let a = [this._window.findChildByName("stop_dancing_button"), this._window.findChildByName("back_btn")];
    for (let f of a) f?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    let s = this._window.findChildByName("buttonContainer");
    let d = this._widget?.assets?.getAssetByName("memenu_dance_button");
    if (s == null || d == null || this._widget?.windowManager == null) return;
    for (let f = 1; f <= 4; f++) {
      if (!(RoomWidgetDanceMessage.CLUB_STYLE.indexOf(f) >= 0 ? this._widget.allowHabboClubDances : true)) continue;
      let b = this._widget.windowManager.buildFromXML(d.content);
      if (b != null) {
        b.name = `dance_${f}_button`;
        b.caption = `\${widget.memenu.dance${f}}`;
        b.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
        s.addListItemAt(b, Math.max(0, s.numListItems - 1));
        if (this._widget.hasEffectOn) {
          b.disable();
        } else {
          b.enable();
        }
      }
    }
    let c = this._window.findChildByName("club_info");
    if (c != null && this._widget.isHabboClubActive) {
      c.visible = false;
    }
  }
  onButtonClicked = __name((e) => {
    let r = e.target?.name ?? "";
    switch (r) {
      case "dance_1_button":
      case "dance_2_button":
      case "dance_3_button":
      case "dance_4_button": {
        let a = r.split("_");
        let s = Number.parseInt(a[1] ?? "0", 10);
        this._widget?.messageListener?.processWidgetMessage(new RoomWidgetDanceMessage(s));
        if (this._widget != null) {
          this._widget.isAvatarDancing = true;
          this._widget.hide();
          this._widget.handler.container?.habboTracking?.trackEventLog("MeMenu", "click", "dance_start");
        }
        break;
      }
      case "stop_dancing_button":
        this._widget?.messageListener?.processWidgetMessage(
          new RoomWidgetDanceMessage(RoomWidgetDanceMessage.NORMAL_STYLE),
        );
        if (this._widget != null) {
          this._widget.isAvatarDancing = false;
          this._widget.hide();
          this._widget.handler.container?.habboTracking?.trackEventLog("MeMenu", "click", "dance_stop");
        }
        break;
      case "back_btn":
        this._widget?.changeView(MeMenuWidget.MAIN_VIEW);
        break;
      default:
        break;
    }
  }, "onButtonClicked");
};
