var MeMenuDanceView = class {
  static {
    __name(this, "MeMenuDanceView");
  }
  _widget = null;
  _window = null;
  init(widget, t) {
    this._widget = widget;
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
    let assetByName = this._widget?.assets?.getAssetByName("memenu_dance");
    if (assetByName != null) {
      this._window = this._widget?.windowManager?.buildFromXML(assetByName.content);
    }
    if (this._window == null) throw new Error("Failed to construct dance view window from XML!");
    this._window.name = e;
    let a = [this._window.findChildByName("stop_dancing_button"), this._window.findChildByName("back_btn")];
    for (let f of a) f?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    let childByName = this._window.findChildByName("buttonContainer");
    let assetByName2 = this._widget?.assets?.getAssetByName("memenu_dance_button");
    if (childByName == null || assetByName2 == null || this._widget?.windowManager == null) return;
    for (let i = 1; i <= 4; i++) {
      if (!(RoomWidgetDanceMessage.CLUB_STYLE.indexOf(i) >= 0 ? this._widget.allowHabboClubDances : true)) continue;
      let b = this._widget.windowManager.buildFromXML(assetByName2.content);
      if (b != null) {
        b.name = `dance_${i}_button`;
        b.caption = `\${widget.memenu.dance${i}}`;
        b.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
        childByName.addListItemAt(b, Math.max(0, childByName.numListItems - 1));
        if (this._widget.hasEffectOn) {
          b.disable();
        } else {
          b.enable();
        }
      }
    }
    let childByName2 = this._window.findChildByName("club_info");
    if (childByName2 != null && this._widget.isHabboClubActive) {
      childByName2.visible = false;
    }
  }
  onButtonClicked = __name((e) => {
    let name = e.target?.name ?? "";
    switch (name) {
      case "dance_1_button":
      case "dance_2_button":
      case "dance_3_button":
      case "dance_4_button": {
        let a = name.split("_");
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
