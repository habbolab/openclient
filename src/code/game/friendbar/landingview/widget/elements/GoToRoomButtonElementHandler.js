var GoToRoomButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "GoToRoomButtonElementHandler");
  }
  onClick() {
    this.landingView.goToRoom();
    this.landingView.tracking?.trackGoogle("landingView", "click_genericgoto");
  }
};
