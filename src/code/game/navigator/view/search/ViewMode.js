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
  static getViewMode(e) {
    return e === ViewMode.OFFICIAL_VIEW_CODE
      ? ViewMode.OFFICIAL_VIEW
      : e === ViewMode.MYWORLD_VIEW_CODE
        ? ViewMode.MY_WORLD_VIEW
        : e === ViewMode.ROOM_ADS_VIEW_CODE
          ? ViewMode.ROOM_AD_VIEW
          : e === ViewMode.NEW_ADS_VIEW_CODE || e.indexOf(ViewMode.ADS_VIEW_CODE_PREFIX) === 0
            ? ViewMode.NEW_AD_VIEW
            : ViewMode.HOTEL_VIEW;
  }
  static isEventViewMode(e) {
    return e === ViewMode.ROOM_AD_VIEW || e === ViewMode.NEW_AD_VIEW;
  }
};
