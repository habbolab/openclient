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
    let isTimeScore = false;
    if (
      highScoreStuffData.clearType !== HighScoreDisplayWidget.INVALID_ID &&
      highScoreStuffData.scoreType !== HighScoreDisplayWidget.INVALID_ID
    ) {
      isTimeScore =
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
        localization?.getLocalization(
          isTimeScore ? "high.score.display.time.header" : "high.score.display.score.header",
        ) ?? "";
      childByName.invalidate();
    }
    let childByName2 = this._bubble.findChildByName("entries");
    if (childByName2 != null) {
      for (let entry of highScoreStuffData.entries) {
        let entryRow = this._entryTemplate.clone();
        let childByName = entryRow.getChildByName("usernames");
        let childByName3 = entryRow.getChildByName("score");
        if (childByName != null) {
          childByName.caption = this.getUserNameList(entry.users);
        }
        let scoreText = isTimeScore
          ? entry.score >= 3600
            ? HighScoreDisplayWidget.scoreToTime(entry.score, 3)
            : HighScoreDisplayWidget.scoreToTime(entry.score, 2)
          : entry.score.toString();
        if (childByName3 != null) {
          childByName3.caption = scoreText;
        }
        childByName2.addListItem(entryRow);
      }
      childByName2.invalidate();
    }
  }
  setRelativePositionToRoomObjectAt(objectX, objectY) {
    if (this._bubble != null) {
      this._bubble.x = objectX + HighScoreDisplayWidget.RELATIVE_OFFSET_X;
      this._bubble.y = objectY + HighScoreDisplayWidget.RELATIVE_OFFSET_Y;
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
  resizeRootContainerToDesktop = __name((event) => {
    this._rootContainer.width = this._rootContainer.desktop.width;
    this._rootContainer.height = this._rootContainer.desktop.height;
  }, "resizeRootContainerToDesktop");
  createWindow() {
    let assetByName = this.assets?.getAssetByName("high_score_display_xml");
    if (assetByName?.content == null) return;
    let bubbleWindow = this.windowManager?.buildFromXML(assetByName.content);
    if (bubbleWindow != null) {
      this._entryTemplate = bubbleWindow.findChildByName("entry_template");
      bubbleWindow.findChildByName("entries")?.removeListItem(this._entryTemplate);
      this._bubble = bubbleWindow;
      this._bubble.x = this._lastBubblePosition.x;
      this._bubble.y = this._lastBubblePosition.y;
      this._rootContainer.addChild(bubbleWindow);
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
  getUserNameList(userNames) {
    return userNames.join(", ");
  }
  static scoreToTime(score, unitCount) {
    let unitLimits = [60, 60, 24];
    if (unitCount < 1 || unitCount > unitLimits.length) return score.toString();
    let timeText = "";
    let remaining = score;
    for (let i = 0; i < unitCount; i++) {
      let part;
      if (i === unitCount - 1) {
        part = remaining.toString();
      } else {
        part = String(remaining % unitLimits[i]);
        remaining = Math.floor(remaining / unitLimits[i]);
      }
      if (part.length < 2 && i < 2) {
        part = `0${part}`;
      }
      timeText = `${part}:${timeText}`;
    }
    return timeText.substring(0, timeText.length - 1);
  }
};
