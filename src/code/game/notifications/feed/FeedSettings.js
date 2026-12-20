var FeedSettings = class FeedSettings {
  static {
    __name(this, "FeedSettings");
  }
  static FEED_ITEM_TYPE_ME = 0;
  static FEED_ITEM_TYPE_FRIENDS = 1;
  static FEED_ITEM_TYPE_HOTEL = 2;
  static FEED_ITEM_TYPE_NOTIFICATION = 3;
  static FEED_CATEGORY_ME = 0;
  static FEED_CATEGORY_FRIENDS = 1;
  static FEED_CATEGORY_HOTEL = 2;
  _notificationController;
  _visibleFeedCategories;
  constructor(notificationController) {
    this._notificationController = notificationController;
    this._visibleFeedCategories = [
      FeedSettings.FEED_CATEGORY_FRIENDS,
      FeedSettings.FEED_CATEGORY_ME,
      FeedSettings.FEED_CATEGORY_HOTEL,
    ];
  }
  dispose() {
    this._notificationController = null;
    this._visibleFeedCategories = [];
  }
  getVisibleFeedCategories() {
    return [...this._visibleFeedCategories];
  }
  toggleVisibleFeedCategory(category) {
    this._notificationController?.updateFeedCategoryFiltering();
  }
};
