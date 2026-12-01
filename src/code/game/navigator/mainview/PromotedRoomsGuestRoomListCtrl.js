var PromotedRoomsGuestRoomListCtrl = class extends GuestRoomListCtrl {
  static {
    __name(this, "PromotedRoomsGuestRoomListCtrl");
  }
  _category = null;
  constructor(e) {
    super(e, -6, false);
  }
  set category(e) {
    this._category = e;
  }
  getRooms() {
    return this._category?.rooms ?? [];
  }
  beforeEnterRoom(e) {
    if (this._category != null && this.navigator?.data != null) {
      this.navigator.data.roomSessionTags = new RoomSessionTags(this._category.code, `${e + 2}`);
    }
  }
};
