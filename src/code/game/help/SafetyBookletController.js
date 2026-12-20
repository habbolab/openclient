var SafetyBookletController = class SafetyBookletController {
  constructor(habboHelp) {
    this._habboHelp = habboHelp;
  }
  static {
    __name(this, "SafetyBookletController");
  }
  static FIRST_PAGE = 0;
  static LAST_PAGE = 7;
  _modalDialog = null;
  _window = null;
  _disposed = false;
  _currentPage = 0;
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
  openSafetyBooklet() {
    this.closeWindow();
    this._modalDialog = this._habboHelp?.getModalXmlWindow("safety_booklet") ?? null;
    this._window = this._modalDialog?.rootWindow;
    if (this._window != null) {
      this._window.procedure = this.onWindowEvent;
      this.setCurrentPage(SafetyBookletController.FIRST_PAGE);
      this._habboHelp?.tracking?.trackEventLog("Quiz", "", "talent.quiz.open");
    }
  }
  closeWindow() {
    this._window = null;
    this._modalDialog?.dispose();
    this._modalDialog = null;
  }
  onWindowEvent = __name((event, target) => {
    if (!(this._disposed || this._window == null || event.type !== WindowMouseEvent.CLICK))
      switch (target.name) {
        case "header_button_close":
          this.closeWindow();
          break;
        case "next_button":
          this.setCurrentPage(Math.min(SafetyBookletController.LAST_PAGE, this._currentPage + 1));
          this._habboHelp?.tracking?.trackEventLog("Quiz", `${this._currentPage}`, "talent.quiz.change_page");
          this._habboHelp?.trackGoogle("safetyBooklet", `clickNextPage_${this._currentPage}`);
          break;
        case "back_button":
        case "previous_button":
          this.setCurrentPage(Math.max(SafetyBookletController.FIRST_PAGE, this._currentPage - 1));
          this._habboHelp?.tracking?.trackEventLog("Quiz", `${this._currentPage}`, "talent.quiz.change_page");
          this._habboHelp?.trackGoogle("safetyBooklet", `clickPrevPage_${this._currentPage}`);
          break;
        case "quiz_button":
          this._habboHelp?.trackGoogle("safetyBooklet", "clickQuiz");
          this._habboHelp?.showSafetyQuiz();
          break;
        case "ok_button":
          this._habboHelp?.trackGoogle("safetyBooklet", "clickOk");
          this._habboHelp?.showSafetyQuiz();
          this._habboHelp?.closeSafetyBooklet();
          break;
      }
  }, "onWindowEvent");
  setCurrentPage(currentPage) {
    this._currentPage = currentPage;
    if (this._window != null) {
      this._window.findChildByName("safety.quiz.explanation").visible = !(this._habboHelp?.safetyQuizDisabled ?? false);
      if (this._currentPage < SafetyBookletController.LAST_PAGE) {
        this._window.findChildByName("previous_button").visible =
          this._currentPage !== SafetyBookletController.FIRST_PAGE;
        this._window.findChildByName("illustration").assetUri =
          `\${image.library.url}safetyquiz/page_${this._currentPage}.png`;
        this._window.findChildByName("safety_image").assetUri = "${image.library.url}safetyquiz/safety_off.png";
        (this._window.findChildByName("page_widget")?.widget).position = this._currentPage + 1;
        this._window.findChildByName("title").caption = `\${safety.booklet.page.${this._currentPage}.title}`;
        this._window.findChildByName("description").caption =
          `\${safety.booklet.page.${this._currentPage}.description}`;
        this._window.findChildByName("page_container").visible = true;
        this._window.findChildByName("final_page").visible = false;
        this._window.findChildByName("final_page_no_questions").visible = false;
        this._window.findChildByName("page_container").invalidate();
      } else {
        this._window.findChildByName("illustration").assetUri = "${image.library.url}safetyquiz/page_end.png";
        this._window.findChildByName("safety_image").assetUri = "${image.library.url}safetyquiz/safety_on.png";
        (this._window.findChildByName("page_widget")?.widget).position = 0;
        this._window.findChildByName("page_container").visible = false;
        if (this._habboHelp?.safetyQuizDisabled ?? false) {
          this._window.findChildByName("final_page_no_questions").visible = true;
          this._window.findChildByName("final_page_no_questions").invalidate();
        } else {
          this._window.findChildByName("final_page").visible = true;
          this._window.findChildByName("final_page").invalidate();
        }
      }
    }
  }
};
