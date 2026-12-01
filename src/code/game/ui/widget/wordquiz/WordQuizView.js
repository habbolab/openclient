var WordQuizView = class WordQuizView {
  constructor(e) {
    this._widget = e;
    WordQuizView._resultViewDurationMs =
      (this._widget?.handler.containerRef?.config?.getInteger("poll.word.quiz.result.view.seconds", 4) ?? 4) * 1e3;
    if (WordQuizView._useContainerWindow) {
      this._window = this._widget?.windowManager?.createWindow("wordquiz_container", "", 0, 0, 0, null, null, 0, 2);
      if (this._window != null) {
        this._window.width = this._window.desktop.width;
        this._window.height = this._window.desktop.height;
      }
    }
  }
  static {
    __name(this, "WordQuizView");
  }
  static STATE_QUESTION = 0;
  static STATE_RESULT = 1;
  static _useContainerWindow = false;
  static _resultViewDurationMs = 0;
  _window = null;
  _waitTimer = null;
  _topicText = null;
  dispose() {
    this._widget = null;
    this.removeWindow();
    if (this._window != null) {
      this._window.desktop.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
      this._window.dispose();
      this._window = null;
    }
  }
  get mainWindow() {
    return this._window;
  }
  createWindow(e, t = null) {
    this.removeWindow();
    let r = e === WordQuizView.STATE_QUESTION ? "wordquiz_question_xml" : "wordquiz_result_xml";
    let s = this._widget?.assets?.getAssetByName(r)?.content;
    if (s == null || this._widget?.windowManager == null) return;
    if (WordQuizView._useContainerWindow) {
      this._window?.buildFromXML(s);
    } else {
      this._window = this._widget.windowManager.buildFromXML(s);
    }
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._window.findChildByName("button_like")?.addEventListener(WindowMouseEvent.CLICK, this.onLike);
    this._window.findChildByName("button_dislike")?.addEventListener(WindowMouseEvent.CLICK, this.onDislike);
    if (t != null) {
      this._topicText = t;
    }
    let o = this._window.findChildByName("quiz_topic");
    if (o != null) {
      o.caption = this._topicText ?? "";
      o.width = Math.min(660, this.getCorrectTextWidth(e, this._topicText) + 6);
      o.y = 3;
    }
    this.positionWindow();
    this._window.desktop.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
  }
  removeWindow() {
    if (!(this._window == null || this._window.numChildren === 0)) {
      if (WordQuizView._useContainerWindow) {
        this._window.removeChildAt(0)?.dispose();
      } else {
        this._window.desktop.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
        this._window.dispose();
        this._window = null;
      }
      if (this._waitTimer != null) {
        this._waitTimer.reset();
        this._waitTimer = null;
      }
    }
  }
  updateCounter(e) {
    let t = this._window?.findChildByName("countdown");
    if (t != null) {
      t.caption = e === "0" ? "" : e;
    }
  }
  updateResults(e) {
    if (this._window == null || e == null) return;
    let t = e.getValue(WordQuizWidget.VALUE_KEY_DISLIKE) ?? 0;
    let r = this._window.findChildByName("lbl_dislike_count");
    if (r != null) {
      r.text = t.toString();
    }
    t = e.getValue(WordQuizWidget.VALUE_KEY_LIKE) ?? 0;
    r = this._window.findChildByName("lbl_like_count");
    if (r != null) {
      r.text = t.toString();
    }
  }
  displayResults(e) {
    this.createWindow(WordQuizView.STATE_RESULT);
    this.updateResults(e);
    this._waitTimer = new Timer(WordQuizView._resultViewDurationMs, 1);
    this._waitTimer.addEventListener(TimerEvent.TIMER, this.onWaitTimer);
    this._waitTimer.start();
  }
  getCorrectTextWidth(e, t = null) {
    let r = e === WordQuizView.STATE_QUESTION ? "wordquiz_question_xml" : "wordquiz_result_xml";
    let s = this._widget?.assets?.getAssetByName(r)?.content;
    let o = s != null ? this._widget?.windowManager?.buildFromXML(s) : null;
    if (o == null) return 0;
    let d = o.findChildByName("quiz_topic");
    if (d != null) {
      d.caption = t ?? "";
      d.width = 660;
    }
    let c = o.findChildByName("quiz_topic")?.textWidth ?? 0;
    o.dispose();
    return c;
  }
  onWaitTimer = __name((e) => {
    this.removeWindow();
  }, "onWaitTimer");
  onLike = __name((e) => {
    this._widget?.sendAnswer(1);
  }, "onLike");
  onDislike = __name((e) => {
    this._widget?.sendAnswer(0);
  }, "onDislike");
  onDesktopResized = __name((e) => {
    this.positionWindow();
  }, "onDesktopResized");
  positionWindow() {
    if (this._window == null || this._window.numChildren === 0) return;
    let e = this._window.getChildAt(0);
    if (e != null) {
      this._window.x = this._window.desktop.width / 2 - e.width / 2;
      this._window.y = 6;
    }
  }
};
