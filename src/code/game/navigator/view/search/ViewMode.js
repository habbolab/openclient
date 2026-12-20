var ViewMode = class ViewMode {
  static {
    __name(this, "ViewMode");
  }
  static MYWORLD_VIEW_CODE = "myworld_view";
  static HOTEL_VIEW_CODE = "hotel_view";
  static OFFICIAL_VIEW_CODE = "official_view";
  static ROOM_ADS_VIEW_CODE = "roomads_view";
  static NEW_ADS_VIEW_CODE = "new_ads";
  static ADS_VIEW_CODE_PREFIX = "eventcategory__";
  static OFFICIAL_VIEW = 0;
  static MY_WORLD_VIEW = 1;
  static HOTEL_VIEW = 2;
  static ROOM_AD_VIEW = 3;
  static NEW_AD_VIEW = 4;
  static getViewMode(searchCode) {
    return searchCode === ViewMode.OFFICIAL_VIEW_CODE
      ? ViewMode.OFFICIAL_VIEW
      : searchCode === ViewMode.MYWORLD_VIEW_CODE
        ? ViewMode.MY_WORLD_VIEW
        : searchCode === ViewMode.ROOM_ADS_VIEW_CODE
          ? ViewMode.ROOM_AD_VIEW
          : searchCode === ViewMode.NEW_ADS_VIEW_CODE || searchCode.indexOf(ViewMode.ADS_VIEW_CODE_PREFIX) === 0
            ? ViewMode.NEW_AD_VIEW
            : ViewMode.HOTEL_VIEW;
  }
  static isEventViewMode(viewMode) {
    return viewMode === ViewMode.ROOM_AD_VIEW || viewMode === ViewMode.NEW_AD_VIEW;
  }
};
