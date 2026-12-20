var WordQuizView = class WordQuizView {
  constructor(widget) {
    this._widget = widget;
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
  createWindow(state, topicText = null) {
    this.removeWindow();
    let assetName = state === WordQuizView.STATE_QUESTION ? "wordquiz_question_xml" : "wordquiz_result_xml";
    let content = this._widget?.assets?.getAssetByName(assetName)?.content;
    if (content == null || this._widget?.windowManager == null) return;
    if (WordQuizView._useContainerWindow) {
      this._window?.buildFromXML(content);
    } else {
      this._window = this._widget.windowManager.buildFromXML(content);
    }
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._window.findChildByName("button_like")?.addEventListener(WindowMouseEvent.CLICK, this.onLike);
    this._window.findChildByName("button_dislike")?.addEventListener(WindowMouseEvent.CLICK, this.onDislike);
    if (topicText != null) {
      this._topicText = topicText;
    }
    let childByName = this._window.findChildByName("quiz_topic");
    if (childByName != null) {
      childByName.caption = this._topicText ?? "";
      childByName.width = Math.min(660, this.getCorrectTextWidth(state, this._topicText) + 6);
      childByName.y = 3;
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
  updateCounter(countdown) {
    let childByName = this._window?.findChildByName("countdown");
    if (childByName != null) {
      childByName.caption = countdown === "0" ? "" : countdown;
    }
  }
  updateResults(map) {
    if (this._window == null || map == null) return;
    let count = map.getValue(WordQuizWidget.VALUE_KEY_DISLIKE) ?? 0;
    let label = this._window.findChildByName("lbl_dislike_count");
    if (label != null) {
      label.text = count.toString();
    }
    count = map.getValue(WordQuizWidget.VALUE_KEY_LIKE) ?? 0;
    label = this._window.findChildByName("lbl_like_count");
    if (label != null) {
      label.text = count.toString();
    }
  }
  displayResults(map) {
    this.createWindow(WordQuizView.STATE_RESULT);
    this.updateResults(map);
    this._waitTimer = new Timer(WordQuizView._resultViewDurationMs, 1);
    this._waitTimer.addEventListener(TimerEvent.TIMER, this.onWaitTimer);
    this._waitTimer.start();
  }
  getCorrectTextWidth(state, topicText = null) {
    let assetName = state === WordQuizView.STATE_QUESTION ? "wordquiz_question_xml" : "wordquiz_result_xml";
    let content = this._widget?.assets?.getAssetByName(assetName)?.content;
    let window = content != null ? this._widget?.windowManager?.buildFromXML(content) : null;
    if (window == null) return 0;
    let childByName = window.findChildByName("quiz_topic");
    if (childByName != null) {
      childByName.caption = topicText ?? "";
      childByName.width = 660;
    }
    let textWidth = window.findChildByName("quiz_topic")?.textWidth ?? 0;
    window.dispose();
    return textWidth;
  }
  onWaitTimer = __name((event) => {
    this.removeWindow();
  }, "onWaitTimer");
  onLike = __name((event) => {
    this._widget?.sendAnswer(1);
  }, "onLike");
  onDislike = __name((event) => {
    this._widget?.sendAnswer(0);
  }, "onDislike");
  onDesktopResized = __name((event) => {
    this.positionWindow();
  }, "onDesktopResized");
  positionWindow() {
    if (this._window == null || this._window.numChildren === 0) return;
    let child = this._window.getChildAt(0);
    if (child != null) {
      this._window.x = this._window.desktop.width / 2 - child.width / 2;
      this._window.y = 6;
    }
  }
};
