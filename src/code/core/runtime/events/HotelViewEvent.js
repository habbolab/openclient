var HotelViewEvent = class extends FlashEvent {
  static {
    __name(this, "HotelViewEvent");
  }
  static HOTEL_VIEW_READY = "HOTEL_VIEW_READY";
  constructor(e, t = false, r = false) {
    super(e, t, r);
  }
};
