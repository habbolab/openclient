var SearchTabPageDecorator = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "SearchTabPageDecorator");
  }
  refreshCustomContent(container) {
    this.refreshRoomCompetitionsHeader(container);
  }
  tabSelected() {}
  refreshFooter(container) {}
  navigatorOpenedWhileInTab() {
    this._navigator.mainViewCtrl?.open();
  }
  get filterCategory() {
    return null;
  }
  setSubSelection(searchType) {}
  processSearchParam(searchParam) {
    return searchParam;
  }
  refreshRoomCompetitionsHeader(container) {
    let childByName = container.getChildByName("room_competitions_header");
    if (childByName == null || this._navigator.data.competitionRoomsData == null) {
      if (childByName != null) {
        childByName.visible = false;
      }
      return;
    }
    let pageIndex = this._navigator.data.competitionRoomsData.pageIndex;
    let pageCount = this._navigator.data.competitionRoomsData.pageCount;
    let page = pageIndex + 1;
    if (pageCount < 2) {
      childByName.visible = false;
      return;
    }
    childByName.visible = true;
    this._navigator.registerParameter("navigator.roomcompetitionspager", "page", `${page}`);
    this._navigator.registerParameter("navigator.roomcompetitionspager", "total", `${pageCount}`);
    let childByName2 = childByName.findChildByName("next_button");
    let childByName3 = childByName.findChildByName("prev_button");
    if (childByName2 != null) {
      childByName2.visible = page < pageCount;
      childByName2.procedure = this.onNextButton;
    }
    if (childByName3 != null) {
      childByName3.visible = page > 1;
      childByName3.procedure = this.onPrevButton;
    }
  }
  onNextButton = __name((event, t) => {
    if (event.type === WindowMouseEvent.CLICK && this._navigator.data.competitionRoomsData != null) {
      this._navigator.performCompetitionRoomsSearch(
        this._navigator.data.competitionRoomsData.goalId,
        this._navigator.data.competitionRoomsData.pageIndex + 1,
      );
    }
  }, "onNextButton");
  onPrevButton = __name((event, t) => {
    if (event.type === WindowMouseEvent.CLICK && this._navigator.data.competitionRoomsData != null) {
      this._navigator.performCompetitionRoomsSearch(
        this._navigator.data.competitionRoomsData.goalId,
        this._navigator.data.competitionRoomsData.pageIndex - 1,
      );
    }
  }, "onPrevButton");
};
