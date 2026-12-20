var HabboWayController = class HabboWayController {
  constructor(habboHelp) {
    this._habboHelp = habboHelp;
  }
  static {
    __name(this, "HabboWayController");
  }
  static FIRST_PAGE = 0;
  _currentPage = 0;
  _modalDialog = null;
  _window = null;
  _disposed = false;
  dispose() {
    if (!this._disposed) {
      this.closeWindow();
      this._habboHelp = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  showHabboWay() {
    this.closeWindow();
    this._modalDialog = this._habboHelp?.getModalXmlWindow("habbo_way") ?? null;
    this._window = this._modalDialog?.rootWindow;
    if (this._window != null) {
      this._window.procedure = this.onWindowEvent;
      (this._window.findChildByName("page_widget")?.widget).size = this.finalPage;
      this.setCurrentPage(HabboWayController.FIRST_PAGE);
    }
  }
  closeWindow() {
    this._window = null;
    this._modalDialog?.dispose();
    this._modalDialog = null;
  }
  get finalPage() {
    return this._habboHelp?.getInteger("help.habboway.page.count", 6) ?? 6;
  }
  onWindowEvent = __name((windowEvent, target) => {
    if (!(this._disposed || this._window == null || windowEvent.type !== WindowMouseEvent.CLICK))
      switch (target.name) {
        case "header_button_close":
          this.closeWindow();
          break;
        case "next_button":
          this.setCurrentPage(Math.min(this.finalPage, this._currentPage + 1));
          this._habboHelp?.trackGoogle("habboWay", `clickNextPage_${this._currentPage}`);
          break;
        case "back_button":
        case "previous_button":
          this.setCurrentPage(Math.max(HabboWayController.FIRST_PAGE, this._currentPage - 1));
          this._habboHelp?.trackGoogle("habboWay", `clickPrevPage_${this._currentPage}`);
          break;
        case "quiz_button":
          this._habboHelp?.trackGoogle("habboWay", "clickQuiz");
          this._habboHelp?.showHabboWayQuiz();
          break;
      }
  }, "onWindowEvent");
  setCurrentPage(currentPage) {
    this._currentPage = currentPage;
    if (this._window != null) {
      if (this._currentPage < this.finalPage) {
        this._window.findChildByName("previous_button").visible = this._currentPage !== HabboWayController.FIRST_PAGE;
        this._window.findChildByName("illustration").assetUri =
          `\${image.library.url}habboway/page_${this._currentPage}.png`;
        this._window.findChildByName("dove_image").assetUri = "help_habboway_dove_off";
        (this._window.findChildByName("page_widget")?.widget).position = this._currentPage + 1;
        this._window.findChildByName("correct_title").caption = `\${habbo.way.page.${this._currentPage}.correct.title}`;
        this._window.findChildByName("correct_description").caption =
          `\${habbo.way.page.${this._currentPage}.correct.description}`;
        this._window.findChildByName("wrong_title").caption = `\${habbo.way.page.${this._currentPage}.wrong.title}`;
        this._window.findChildByName("wrong_description").caption =
          `\${habbo.way.page.${this._currentPage}.wrong.description}`;
        this._window.findChildByName("page_container").visible = true;
        this._window.findChildByName("final_page").visible = false;
        this._window.findChildByName("page_container").invalidate();
      } else {
        this._window.findChildByName("illustration").assetUri = "${image.library.url}habboway/page_end.png";
        this._window.findChildByName("dove_image").assetUri = "help_habboway_dove_on";
        (this._window.findChildByName("page_widget")?.widget).position = 0;
        this._window.findChildByName("page_container").visible = false;
        this._window.findChildByName("final_page").visible = true;
        this._window.findChildByName("final_page").invalidate();
      }
    }
  }
};
