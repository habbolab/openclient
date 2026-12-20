var HotelViewEvent = class extends FlashEvent {
  static {
    __name(this, "HotelViewEvent");
  }
  static HOTEL_VIEW_READY = "HOTEL_VIEW_READY";
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
