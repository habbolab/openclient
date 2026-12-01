var ClubSpecialInfoBubbleView = class ClubSpecialInfoBubbleView {
  constructor(e, t, r, a) {
    this._controller = e;
    this._data = r;
    this._window = t.buildFromXML(this._controller?.assets.getAssetByName("club_center_special_info_xml")?.content);
    if (this._window == null) return;
    this._window.procedure = this.onInput;
    this.positionWindow(a);
    this.setElementText(
      "info_creditsspent",
      this.getLocalization("hccenter.breakdown.creditsspent").replace(
        "%credits%",
        String(this._data.totalCreditsSpent),
      ),
    );
    let s = Math.trunc(this._data.kickbackPercentage * 100);
    let o = this._controller?.localization?.getLocalization("hccenter.breakdown.paydayfactor.percent", "") ?? "";
    if (o.length > 0) {
      o = o.replace("%percent%", String(s)).replace("%multiplier%", String(this._data.kickbackPercentage));
    } else {
      o = this.getLocalization("hccenter.breakdown.paydayfactor").replace(
        "%percent%",
        String(this._data.kickbackPercentage),
      );
    }
    this.setElementText("info_factor", o);
    this.setElementText(
      "info_streakbonus",
      this.getLocalization("hccenter.breakdown.streakbonus").replace(
        "%credits%",
        String(this._data.creditRewardForStreakBonus),
      ),
    );
    let d =
      Math.trunc(
        (this._data.kickbackPercentage * this._data.totalCreditsSpent + this._data.creditRewardForStreakBonus) * 100,
      ) / 100;
    let c = Math.trunc((this._data.creditRewardForMonthlySpent + this._data.creditRewardForStreakBonus) * 100) / 100;
    this.setElementText(
      "info_total",
      this.getLocalization("hccenter.breakdown.total").replace("%credits%", String(c)).replace("%actual%", String(d)),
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
  onInput = __name((e, t) => {
    let r = e;
    let a = t;
    if (!(r?.type !== WindowMouseEvent.DOWN || a == null || this._controller == null)) {
      r.stopImmediatePropagation();
      if (a.name === "special_infolink") {
        this._controller.openPaydayHelpPage();
      }
      this._controller.removeBreakdown();
    }
  }, "onInput");
  onStageClick = __name(() => {
    this._controller?.removeBreakdown();
  }, "onStageClick");
  positionWindow(e) {
    if (e == null || this._window == null || this._controller?.stage == null) return;
    let t = new FlashPoint();
    e.getGlobalPosition(t);
    if (
      this._controller.stage.stageWidth < t.x + e.width + this._window.width + ClubSpecialInfoBubbleView.MARGIN &&
      t.x > this._window.width + ClubSpecialInfoBubbleView.MARGIN
    ) {
      this._window.direction = "right";
      t.x -= this._window.width + ClubSpecialInfoBubbleView.MARGIN;
    } else {
      t.x += e.width + ClubSpecialInfoBubbleView.MARGIN;
    }
    t.y += e.height * 0.5 - this._window.height * 0.5;
    this._window.position = t;
  }
  setElementText(e, t) {
    let r = this._window?.findChildByName(e);
    if (r != null) {
      r.text = t;
    }
  }
  getLocalization(e) {
    return this._controller?.localization?.getLocalization(e, e) ?? "";
  }
};
