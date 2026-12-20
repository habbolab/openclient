var ClubSpecialInfoBubbleView = class ClubSpecialInfoBubbleView {
  constructor(controller, windowManagerComponent, data, windowModel) {
    this._controller = controller;
    this._data = data;
    this._window = windowManagerComponent.buildFromXML(
      this._controller?.assets.getAssetByName("club_center_special_info_xml")?.content,
    );
    if (this._window == null) return;
    this._window.procedure = this.onInput;
    this.positionWindow(windowModel);
    this.setElementText(
      "info_creditsspent",
      this.getLocalization("hccenter.breakdown.creditsspent").replace(
        "%credits%",
        String(this._data.totalCreditsSpent),
      ),
    );
    let percent = Math.trunc(this._data.kickbackPercentage * 100);
    let factorText =
      this._controller?.localization?.getLocalization("hccenter.breakdown.paydayfactor.percent", "") ?? "";
    if (factorText.length > 0) {
      factorText = factorText
        .replace("%percent%", String(percent))
        .replace("%multiplier%", String(this._data.kickbackPercentage));
    } else {
      factorText = this.getLocalization("hccenter.breakdown.paydayfactor").replace(
        "%percent%",
        String(this._data.kickbackPercentage),
      );
    }
    this.setElementText("info_factor", factorText);
    this.setElementText(
      "info_streakbonus",
      this.getLocalization("hccenter.breakdown.streakbonus").replace(
        "%credits%",
        String(this._data.creditRewardForStreakBonus),
      ),
    );
    let actualCredits =
      Math.trunc(
        (this._data.kickbackPercentage * this._data.totalCreditsSpent + this._data.creditRewardForStreakBonus) * 100,
      ) / 100;
    let totalCredits =
      Math.trunc((this._data.creditRewardForMonthlySpent + this._data.creditRewardForStreakBonus) * 100) / 100;
    this.setElementText(
      "info_total",
      this.getLocalization("hccenter.breakdown.total")
        .replace("%credits%", String(totalCredits))
        .replace("%actual%", String(actualCredits)),
    );
    this._window.activate();
    this._controller?.stage?.addEventListener(FlashMouseEvent.CLICK, this.onStageClick);
  }
  static {
    __name(this, "ClubSpecialInfoBubbleView");
  }
  static MARGIN = 8;
  _window = null;
  dispose() {
    this._controller?.stage?.removeEventListener(FlashMouseEvent.CLICK, this.onStageClick);
    this._window?.dispose();
    this._window = null;
    this._controller = null;
  }
  onInput = __name((event, target) => {
    let mouseEvent = event;
    let targetWindow = target;
    if (!(mouseEvent?.type !== WindowMouseEvent.DOWN || targetWindow == null || this._controller == null)) {
      mouseEvent.stopImmediatePropagation();
      if (targetWindow.name === "special_infolink") {
        this._controller.openPaydayHelpPage();
      }
      this._controller.removeBreakdown();
    }
  }, "onInput");
  onStageClick = __name(() => {
    this._controller?.removeBreakdown();
  }, "onStageClick");
  positionWindow(windowModel) {
    if (windowModel == null || this._window == null || this._controller?.stage == null) return;
    let flashPoint = new FlashPoint();
    windowModel.getGlobalPosition(flashPoint);
    if (
      this._controller.stage.stageWidth <
        flashPoint.x + windowModel.width + this._window.width + ClubSpecialInfoBubbleView.MARGIN &&
      flashPoint.x > this._window.width + ClubSpecialInfoBubbleView.MARGIN
    ) {
      this._window.direction = "right";
      flashPoint.x -= this._window.width + ClubSpecialInfoBubbleView.MARGIN;
    } else {
      flashPoint.x += windowModel.width + ClubSpecialInfoBubbleView.MARGIN;
    }
    flashPoint.y += windowModel.height * 0.5 - this._window.height * 0.5;
    this._window.position = flashPoint;
  }
  setElementText(elementName, text) {
    let childByName = this._window?.findChildByName(elementName);
    if (childByName != null) {
      childByName.text = text;
    }
  }
  getLocalization(key) {
    return this._controller?.localization?.getLocalization(key, key) ?? "";
  }
};
