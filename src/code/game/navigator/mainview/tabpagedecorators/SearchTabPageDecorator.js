var SearchTabPageDecorator = class {
  constructor(navigator) {
    this._navigator = navigator;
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
    let childByName = e.getChildByName("room_competitions_header");
    if (childByName == null || this._navigator.data.competitionRoomsData == null) {
      if (childByName != null) {
        childByName.visible = false;
      }
      return;
    }
    let pageIndex = this._navigator.data.competitionRoomsData.pageIndex;
    let pageCount = this._navigator.data.competitionRoomsData.pageCount;
    let s = pageIndex + 1;
    if (pageCount < 2) {
      childByName.visible = false;
      return;
    }
    childByName.visible = true;
    this._navigator.registerParameter("navigator.roomcompetitionspager", "page", `${s}`);
    this._navigator.registerParameter("navigator.roomcompetitionspager", "total", `${pageCount}`);
    let childByName2 = childByName.findChildByName("next_button");
    let childByName3 = childByName.findChildByName("prev_button");
    if (childByName2 != null) {
      childByName2.visible = s < pageCount;
      childByName2.procedure = this.onNextButton;
    }
    if (childByName3 != null) {
      childByName3.visible = s > 1;
      childByName3.procedure = this.onPrevButton;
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
