var CreditsButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "CreditsButtonElementHandler");
  }
  onClick() {
    this.landingView.catalog?.openCreditsHabblet();
  }
};
