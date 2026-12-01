var SearchTabPageDecorator = class {
  constructor(e) {
    this._navigator = e;
  }
  static {
    __name(this, "SearchTabPageDecorator");
  }
  refreshCustomContent(e) {
    this.refreshRoomCompetitionsHeader(e);
  }
  tabSelected() {}
  refreshFooter(e) {}
  navigatorOpenedWhileInTab() {
    this._navigator.mainViewCtrl?.open();
  }
  get filterCategory() {
    return null;
  }
  setSubSelection(e) {}
  processSearchParam(e) {
    return e;
  }
  refreshRoomCompetitionsHeader(e) {
    let t = e.getChildByName("room_competitions_header");
    if (t == null || this._navigator.data.competitionRoomsData == null) {
      if (t != null) {
        t.visible = false;
      }
      return;
    }
    let r = this._navigator.data.competitionRoomsData.pageIndex;
    let a = this._navigator.data.competitionRoomsData.pageCount;
    let s = r + 1;
    if (a < 2) {
      t.visible = false;
      return;
    }
    t.visible = true;
    this._navigator.registerParameter("navigator.roomcompetitionspager", "page", `${s}`);
    this._navigator.registerParameter("navigator.roomcompetitionspager", "total", `${a}`);
    let o = t.findChildByName("next_button");
    let d = t.findChildByName("prev_button");
    if (o != null) {
      o.visible = s < a;
      o.procedure = this.onNextButton;
    }
    if (d != null) {
      d.visible = s > 1;
      d.procedure = this.onPrevButton;
    }
  }
  onNextButton = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._navigator.data.competitionRoomsData != null) {
      this._navigator.performCompetitionRoomsSearch(
        this._navigator.data.competitionRoomsData.goalId,
        this._navigator.data.competitionRoomsData.pageIndex + 1,
      );
    }
  }, "onNextButton");
  onPrevButton = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._navigator.data.competitionRoomsData != null) {
      this._navigator.performCompetitionRoomsSearch(
        this._navigator.data.competitionRoomsData.goalId,
        this._navigator.data.competitionRoomsData.pageIndex - 1,
      );
    }
  }, "onPrevButton");
};
