var GoToHomeRoomButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "GoToHomeRoomButtonElementHandler");
  }
  onClick() {
    this.landingView.navigator?.goToHomeRoom();
  }
};
