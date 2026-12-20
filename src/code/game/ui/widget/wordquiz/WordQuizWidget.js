var WordQuizWidget = class WordQuizWidget extends RoomWidgetBase {
  static {
    __name(this, "WordQuizWidget");
  }
  static ASSET_NAME_LIKE = "wordquiz_like_xml";
  static ASSET_NAME_DISLIKE = "wordquiz_unlike_xml";
  static SIGN_FADE_IN_TIME = 750;
  static SIGN_FADE_OUT_TIME = 750;
  static UPDATE_FREQUENCY = 40;
  static VALUE_KEY_DISLIKE = "0";
  static VALUE_KEY_LIKE = "1";
  _view;
  _wordQuizWidgetCountdownTimer = null;
  _locationTimer = null;
  _showResultTime;
  _countdown = 0;
  _pollId = -1;
  _question = null;
  _showSignCounters = {};
  _answerWindows = [];
  _likeWindowPool = [];
  _dislikeWindowPool = [];
  _answerSent = false;
  get mainWindow() {
    return this._view?.mainWindow ?? null;
  }
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._view = new WordQuizView(this);
    this._showResultTime =
      (this.handler.containerRef?.config?.getInteger("poll.word.quiz.answer.bubble.seconds", 3) ?? 3) * 1e3;
  }
  get handler() {
    return this._handler;
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetWordQuizUpdateEvent.NEW_QUESTION, this.newQuestion);
      eventDispatcher.addEventListener?.(RoomWidgetWordQuizUpdateEvent.QUESTION_ANSWERED, this.answeredQuestion);
      eventDispatcher.addEventListener?.(RoomWidgetWordQuizUpdateEvent.FINISHED, this.questionFinished);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(RoomWidgetWordQuizUpdateEvent.NEW_QUESTION, this.newQuestion);
      eventDispatcher.removeEventListener?.(RoomWidgetWordQuizUpdateEvent.QUESTION_ANSWERED, this.answeredQuestion);
      eventDispatcher.removeEventListener?.(RoomWidgetWordQuizUpdateEvent.FINISHED, this.questionFinished);
      super.unregisterUpdateEvents(eventDispatcher);
    }
  }
  dispose() {
    if (!this.disposed) {
      this._view?.dispose();
      this._view = null;
      this._wordQuizWidgetCountdownTimer?.reset();
      this._wordQuizWidgetCountdownTimer = null;
      this._locationTimer?.reset();
      this._locationTimer = null;
      if (this.windowManager != null) {
        for (let answerWindow of this._answerWindows) this.windowManager.removeWindow(answerWindow.name);
        for (let likeWindow of this._likeWindowPool) likeWindow.destroy();
        this._likeWindowPool.length = 0;
        for (let dislikeWindow of this._dislikeWindowPool) dislikeWindow.destroy();
        this._dislikeWindowPool.length = 0;
      }
      super.dispose();
    }
  }
  newQuestion = __name((event) => {
    this._pollId = event.id;
    this._question = event.question;
    this._answerSent = false;
    this._showSignCounters = {};
    this.showNewQuestion(this._question, event.duration);
  }, "newQuestion");
  questionFinished = __name((event) => {
    this.clearTimers();
    if (this._view != null && this._question != null && Number(this._question.id) === event.questionId) {
      this._view.displayResults(event.answerCounts);
    }
    for (let window of this._answerWindows) this.poolWindow(window.name);
    this._answerWindows.length = 0;
  }, "questionFinished");
  poolWindow(name) {
    if (this.windowManager != null) {
      this.windowManager.removeWindow(name);
    }
  }
  answeredQuestion = __name((event) => {
    this._view?.updateResults(event.answerCounts);
    let userId = event.userId;
    let value = event.value;
    let pool = value === WordQuizWidget.VALUE_KEY_LIKE ? this._likeWindowPool : this._dislikeWindowPool;
    let assetName =
      value === WordQuizWidget.VALUE_KEY_LIKE ? WordQuizWidget.ASSET_NAME_LIKE : WordQuizWidget.ASSET_NAME_DISLIKE;
    let windowName = `${this._pollId}_${userId}_${assetName}`;
    let window = null;
    if (pool.length > 0) window = pool.pop() ?? null;
    else {
      let content = this.assets?.getAssetByName(assetName)?.content;
      window = content != null ? this.windowManager?.buildFromXML(content) : null;
    }
    if (window == null) return;
    window.name = windowName;
    this._answerWindows.push(window);
    this._showSignCounters[windowName] =
      this._showResultTime + WordQuizWidget.SIGN_FADE_IN_TIME + WordQuizWidget.SIGN_FADE_OUT_TIME;
    let avatarRect = this.getAvatarRect(userId);
    if (avatarRect != null) {
      window.x = avatarRect.left + 20;
      window.y = avatarRect.top - 20;
    }
    if (this._locationTimer == null) {
      this._locationTimer = new Timer(WordQuizWidget.UPDATE_FREQUENCY);
      this._locationTimer.addEventListener(TimerEvent.TIMER, this.onLocationTimer);
      this._locationTimer.start();
    }
    let colored = window.getChildByName("colored");
    if (colored != null) {
      colored.blend = 0;
    }
  }, "answeredQuestion");
  onLocationTimer = __name((event) => {
    for (let answerWindow of this._answerWindows) {
      if (answerWindow == null) continue;
      let nameParts = String(answerWindow.name).split("_");
      if (nameParts.length > 1) {
        let userId = Number.parseInt(nameParts[1] ?? "-1", 10);
        let avatarRect = this.getAvatarRect(userId);
        if (avatarRect != null) {
          answerWindow.x = avatarRect.left + 29;
          answerWindow.y = avatarRect.top - 11;
        } else {
          this.poolWindow(answerWindow.name);
          continue;
        }
        this.handleSignWindowVisibility(answerWindow);
      }
    }
  }, "onLocationTimer");
  handleSignWindowVisibility(signWindow) {
    let colored = signWindow.getChildByName("colored");
    let buttonLike = signWindow.getChildByName("button_like");
    if (!(signWindow.name in this._showSignCounters) || colored == null || buttonLike == null) return;
    let counter = this._showSignCounters[signWindow.name];
    counter -= WordQuizWidget.UPDATE_FREQUENCY;
    this._showSignCounters[signWindow.name] = counter;
    if (counter > this._showResultTime + WordQuizWidget.SIGN_FADE_OUT_TIME) {
      let fadeInStep = (WordQuizWidget.SIGN_FADE_IN_TIME / WordQuizWidget.UPDATE_FREQUENCY) * 0.01;
      colored.blend += fadeInStep;
      buttonLike.blend = colored.blend;
    } else if (counter > WordQuizWidget.SIGN_FADE_OUT_TIME) {
      colored.blend = 1;
      buttonLike.blend = 1;
    } else if (counter < WordQuizWidget.SIGN_FADE_OUT_TIME && counter > 0) {
      let fadeOutStep = WordQuizWidget.SIGN_FADE_OUT_TIME / WordQuizWidget.UPDATE_FREQUENCY;
      signWindow.blend -= fadeOutStep * 0.01;
      signWindow.y -= 20 + (70 - signWindow.blend * 120);
    } else if (counter < 0) {
      signWindow.y -= 20 + (70 - signWindow.blend * 120);
      this.poolWindow(signWindow.name);
    }
  }
  getAvatarRect(userId) {
    if (
      this.handler.containerRef?.roomSession == null ||
      this.handler.containerRef.roomEngine == null ||
      this.handler.containerRef.roomSessionManager == null
    )
      return null;
    let roomId = this.handler.containerRef.roomSession.roomId;
    let userData = this.handler.containerRef.roomSessionManager.getSession(roomId)?.userDataManager.getUserData(userId);
    return userData == null
      ? null
      : this.handler.containerRef.roomEngine.getRoomObjectBoundingRectangle(
          roomId,
          userData.roomObjectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
          this.handler.containerRef.getFirstCanvasId(),
        );
  }
  onCountdownDownTimer = __name((event) => {
    if (this._wordQuizWidgetCountdownTimer != null) {
      this._countdown -= 1;
      this._view?.updateCounter(String(this._countdown));
      if (this._countdown === 0) {
        this.clearTimers();
        this._view?.removeWindow();
      }
    }
  }, "onCountdownDownTimer");
  showNewQuestion(question, duration) {
    if (question != null) {
      this._view?.createWindow(WordQuizView.STATE_QUESTION, String(question.content ?? ""));
      this._countdown = 4;
      if (duration > 0) {
        this._wordQuizWidgetCountdownTimer = new Timer(1e3);
        this._countdown = Math.floor(duration / 1e3);
        this._wordQuizWidgetCountdownTimer.addEventListener(TimerEvent.TIMER, this.onCountdownDownTimer);
        this._wordQuizWidgetCountdownTimer.start();
        this._locationTimer = new Timer(WordQuizWidget.UPDATE_FREQUENCY);
        this._locationTimer.addEventListener(TimerEvent.TIMER, this.onLocationTimer);
        this._locationTimer.start();
        this._view?.updateCounter(String(this._countdown));
      }
    }
  }
  clearTimers() {
    this._wordQuizWidgetCountdownTimer?.reset();
    this._wordQuizWidgetCountdownTimer = null;
    this._locationTimer?.reset();
    this._locationTimer = null;
  }
  sendAnswer(answer) {
    this._view?.removeWindow();
    if (this._answerSent) return;
    let roomWidgetPollMessage = new RoomWidgetPollMessage(RoomWidgetPollMessage.ANSWER, this._pollId);
    roomWidgetPollMessage.questionId = Number(this._question?.id ?? 0);
    roomWidgetPollMessage.answers = [String(answer)];
    this.messageListener?.processWidgetMessage(roomWidgetPollMessage);
    this._answerSent = true;
    this._view?.createWindow(WordQuizView.STATE_RESULT);
  }
};
