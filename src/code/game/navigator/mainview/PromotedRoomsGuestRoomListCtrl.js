var PromotedRoomsGuestRoomListCtrl = class extends GuestRoomListCtrl {
  static {
    __name(this, "PromotedRoomsGuestRoomListCtrl");
  }
  _category = null;
  constructor(navigator) {
    super(navigator, -6, false);
  }
  set category(category) {
    this._category = category;
  }
  getRooms() {
    return this._category?.rooms ?? [];
  }
  beforeEnterRoom(index) {
    if (this._category != null && this.navigator?.data != null) {
      this.navigator.data.roomSessionTags = new RoomSessionTags(this._category.code, `${index + 2}`);
    }
  }
};
