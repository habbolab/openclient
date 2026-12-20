var GoToCompetitionRoomButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "GoToCompetitionRoomButtonElementHandler");
  }
  onClick() {
    let property = this.landingView.getProperty("landing.view.community.roomcategory");
    this.landingView.goToRoom(property);
  }
};
