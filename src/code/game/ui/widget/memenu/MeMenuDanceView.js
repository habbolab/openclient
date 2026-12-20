var MeMenuDanceView = class {
  static {
    __name(this, "MeMenuDanceView");
  }
  _widget = null;
  _window = null;
  init(widget, windowName) {
    this._widget = widget;
    this.createWindow(windowName);
  }
  dispose() {
    this._widget = null;
    this._window?.dispose();
    this._window = null;
  }
  get window() {
    return this._window;
  }
  updateUnseenItemCount(elementType, count) {}
  createWindow(windowName) {
    let memenuDance = this._widget?.assets?.getAssetByName("memenu_dance");
    if (memenuDance != null) {
      this._window = this._widget?.windowManager?.buildFromXML(memenuDance.content);
    }
    if (this._window == null) throw new Error("Failed to construct dance view window from XML!");
    this._window.name = windowName;
    let buttons = [this._window.findChildByName("stop_dancing_button"), this._window.findChildByName("back_btn")];
    for (let button of buttons) button?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    let buttonContainer = this._window.findChildByName("buttonContainer");
    let memenuDanceButton = this._widget?.assets?.getAssetByName("memenu_dance_button");
    if (buttonContainer == null || memenuDanceButton == null || this._widget?.windowManager == null) return;
    for (let i = 1; i <= 4; i++) {
      if (!(RoomWidgetDanceMessage.CLUB_STYLE.indexOf(i) >= 0 ? this._widget.allowHabboClubDances : true)) continue;
      let danceButton = this._widget.windowManager.buildFromXML(memenuDanceButton.content);
      if (danceButton != null) {
        danceButton.name = `dance_${i}_button`;
        danceButton.caption = `\${widget.memenu.dance${i}}`;
        danceButton.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
        buttonContainer.addListItemAt(danceButton, Math.max(0, buttonContainer.numListItems - 1));
        if (this._widget.hasEffectOn) {
          danceButton.disable();
        } else {
          danceButton.enable();
        }
      }
    }
    let clubInfo = this._window.findChildByName("club_info");
    if (clubInfo != null && this._widget.isHabboClubActive) {
      clubInfo.visible = false;
    }
  }
  onButtonClicked = __name((event) => {
    let name = event.target?.name ?? "";
    switch (name) {
      case "dance_1_button":
      case "dance_2_button":
      case "dance_3_button":
      case "dance_4_button": {
        let parts = name.split("_");
        let danceStyle = Number.parseInt(parts[1] ?? "0", 10);
        this._widget?.messageListener?.processWidgetMessage(new RoomWidgetDanceMessage(danceStyle));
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
