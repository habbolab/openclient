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
    let roomCompetitionsHeader = container.getChildByName("room_competitions_header");
    if (roomCompetitionsHeader == null || this._navigator.data.competitionRoomsData == null) {
      if (roomCompetitionsHeader != null) {
        roomCompetitionsHeader.visible = false;
      }
      return;
    }
    let pageIndex = this._navigator.data.competitionRoomsData.pageIndex;
    let pageCount = this._navigator.data.competitionRoomsData.pageCount;
    let page = pageIndex + 1;
    if (pageCount < 2) {
      roomCompetitionsHeader.visible = false;
      return;
    }
    roomCompetitionsHeader.visible = true;
    this._navigator.registerParameter("navigator.roomcompetitionspager", "page", `${page}`);
    this._navigator.registerParameter("navigator.roomcompetitionspager", "total", `${pageCount}`);
    let nextButton = roomCompetitionsHeader.findChildByName("next_button");
    let prevButton = roomCompetitionsHeader.findChildByName("prev_button");
    if (nextButton != null) {
      nextButton.visible = page < pageCount;
      nextButton.procedure = this.onNextButton;
    }
    if (prevButton != null) {
      prevButton.visible = page > 1;
      prevButton.procedure = this.onPrevButton;
    }
  }
  onNextButton = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK && this._navigator.data.competitionRoomsData != null) {
      this._navigator.performCompetitionRoomsSearch(
        this._navigator.data.competitionRoomsData.goalId,
        this._navigator.data.competitionRoomsData.pageIndex + 1,
      );
    }
  }, "onNextButton");
  onPrevButton = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK && this._navigator.data.competitionRoomsData != null) {
      this._navigator.performCompetitionRoomsSearch(
        this._navigator.data.competitionRoomsData.goalId,
        this._navigator.data.competitionRoomsData.pageIndex - 1,
      );
    }
  }, "onPrevButton");
};
