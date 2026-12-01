var GoToCompetitionRoomButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "GoToCompetitionRoomButtonElementHandler");
  }
  onClick() {
    let e = this.landingView.getProperty("landing.view.community.roomcategory");
    this.landingView.goToRoom(e);
  }
};
