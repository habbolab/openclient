var HighScoreDisplayWidget = class HighScoreDisplayWidget extends RoomWidgetBase {
  static {
    __name(this, "HighScoreDisplayWidget");
  }
  static INVALID_ID = -1;
  static RELATIVE_OFFSET_X = -138;
  static RELATIVE_OFFSET_Y = -400;
  static SCORETYPE_LOCALIZATION_KEY_POSTFIX = ["perteam", "mostwins", "classic", "fastesttime", "longesttime"];
  static CLEARTYPE_LOCALIZATION_KEY_POSTFIX = ["alltime", "daily", "weekly", "monthly"];
  _rootContainer;
  _bubble = null;
  _entryTemplate = null;
  _roomId = HighScoreDisplayWidget.INVALID_ID;
  _roomObjId = HighScoreDisplayWidget.INVALID_ID;
  _lastBubblePosition = new FlashPoint(0, 0);
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null, localizationManager = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    roomWidgetHandler.widget = this;
    this._rootContainer = this.windowManager?.createWindow(
      "room_widget_highscore_background_container",
      "",
      WindowType.WINDOW_TYPE_CONTAINER,
      WindowStyle.WINDOW_STYLE_DEFAULT,
      WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT,
      new FlashRectangle(0, 0, 10, 10),
      null,
      0,
    );
    this.resizeRootContainerToDesktop();
    this._rootContainer.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.resizeRootContainerToDesktop);
  }
  get mainWindow() {
    return this._rootContainer;
  }
  dispose() {
    if (this._bubble != null) {
      this.destroyWindow();
    }
    this._rootContainer.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.resizeRootContainerToDesktop);
    this._rootContainer.dispose();
    super.dispose();
  }
  open(roomObjId, roomId, highScoreStuffData) {
    if (this._bubble != null) {
      this.destroyWindow();
    }
    let a = false;
    if (
      highScoreStuffData.clearType !== HighScoreDisplayWidget.INVALID_ID &&
      highScoreStuffData.scoreType !== HighScoreDisplayWidget.INVALID_ID
    ) {
      a =
        (HighScoreDisplayWidget.SCORETYPE_LOCALIZATION_KEY_POSTFIX[highScoreStuffData.scoreType] ?? "").indexOf(
          "time",
        ) >= 0;
      let localization = this.handler.container?.localization ?? this.localizations;
      let localization2 =
        localization?.getLocalization(
          `high.score.display.cleartype.${HighScoreDisplayWidget.CLEARTYPE_LOCALIZATION_KEY_POSTFIX[highScoreStuffData.clearType]}`,
        ) ?? "";
      let localization3 =
        localization?.getLocalization(
          `high.score.display.scoretype.${HighScoreDisplayWidget.SCORETYPE_LOCALIZATION_KEY_POSTFIX[highScoreStuffData.scoreType]}`,
        ) ?? "";
      localization?.registerParameter("high.score.display.caption", "cleartype", localization2);
      localization?.registerParameter("high.score.display.caption", "scoretype", localization3);
    }
    this._roomId = roomId;
    this._roomObjId = roomObjId;
    this.createWindow();
    if (this._entryTemplate == null || this._bubble == null) return;
    let localization = this.handler.container?.localization ?? this.localizations;
    let childByName = this._bubble.findChildByName("score_header");
    if (childByName != null) {
      childByName.caption =
        localization?.getLocalization(a ? "high.score.display.time.header" : "high.score.display.score.header") ?? "";
      childByName.invalidate();
    }
    let childByName2 = this._bubble.findChildByName("entries");
    if (childByName2 != null) {
      for (let c of highScoreStuffData.entries) {
        let f = this._entryTemplate.clone();
        let childByName = f.getChildByName("usernames");
        let childByName3 = f.getChildByName("score");
        if (childByName != null) {
          childByName.caption = this.getUserNameList(c.users);
        }
        let _ = a
          ? c.score >= 3600
            ? HighScoreDisplayWidget.scoreToTime(c.score, 3)
            : HighScoreDisplayWidget.scoreToTime(c.score, 2)
          : c.score.toString();
        if (childByName3 != null) {
          childByName3.caption = _;
        }
        childByName2.addListItem(f);
      }
      childByName2.invalidate();
    }
  }
  setRelativePositionToRoomObjectAt(e, t) {
    if (this._bubble != null) {
      this._bubble.x = e + HighScoreDisplayWidget.RELATIVE_OFFSET_X;
      this._bubble.y = t + HighScoreDisplayWidget.RELATIVE_OFFSET_Y;
    }
  }
  get isOpen() {
    return this._bubble != null && this._bubble.visible;
  }
  get roomId() {
    return this._roomId;
  }
  get roomObjId() {
    return this._roomObjId;
  }
  close() {
    this.destroyWindow();
  }
  get handler() {
    return this._handler;
  }
  resizeRootContainerToDesktop = __name((e) => {
    this._rootContainer.width = this._rootContainer.desktop.width;
    this._rootContainer.height = this._rootContainer.desktop.height;
  }, "resizeRootContainerToDesktop");
  createWindow() {
    let assetByName = this.assets?.getAssetByName("high_score_display_xml");
    if (assetByName?.content == null) return;
    let t = this.windowManager?.buildFromXML(assetByName.content);
    if (t != null) {
      this._entryTemplate = t.findChildByName("entry_template");
      t.findChildByName("entries")?.removeListItem(this._entryTemplate);
      this._bubble = t;
      this._bubble.x = this._lastBubblePosition.x;
      this._bubble.y = this._lastBubblePosition.y;
      this._rootContainer.addChild(t);
    }
  }
  destroyWindow() {
    if (this._bubble != null) {
      this._rootContainer.removeChild(this._bubble);
      this._lastBubblePosition.x = this._bubble.x;
      this._lastBubblePosition.y = this._bubble.y;
      this._bubble.dispose();
      this._bubble = null;
      this._roomId = HighScoreDisplayWidget.INVALID_ID;
      this._roomObjId = HighScoreDisplayWidget.INVALID_ID;
    }
  }
  getUserNameList(e) {
    return e.join(", ");
  }
  static scoreToTime(e, t) {
    let r = [60, 60, 24];
    if (t < 1 || t > r.length) return e.toString();
    let a = "";
    let s = e;
    for (let i = 0; i < t; i++) {
      let d;
      if (i === t - 1) {
        d = s.toString();
      } else {
        d = String(s % r[i]);
        s = Math.floor(s / r[i]);
      }
      if (d.length < 2 && i < 2) {
        d = `0${d}`;
      }
      a = `${d}:${a}`;
    }
    return a.substring(0, a.length - 1);
  }
};
