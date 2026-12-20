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
        for (let e of this._answerWindows) this.windowManager.removeWindow(e.name);
        for (let e of this._likeWindowPool) e.destroy();
        this._likeWindowPool.length = 0;
        for (let e of this._dislikeWindowPool) e.destroy();
        this._dislikeWindowPool.length = 0;
      }
      super.dispose();
    }
  }
  newQuestion = __name((e) => {
    this._pollId = e.id;
    this._question = e.question;
    this._answerSent = false;
    this._showSignCounters = {};
    this.showNewQuestion(this._question, e.duration);
  }, "newQuestion");
  questionFinished = __name((e) => {
    this.clearTimers();
    if (this._view != null && this._question != null && Number(this._question.id) === e.questionId) {
      this._view.displayResults(e.answerCounts);
    }
    for (let t of this._answerWindows) this.poolWindow(t.name);
    this._answerWindows.length = 0;
  }, "questionFinished");
  poolWindow(e) {
    if (this.windowManager != null) {
      this.windowManager.removeWindow(e);
    }
  }
  answeredQuestion = __name((e) => {
    this._view?.updateResults(e.answerCounts);
    let userId = e.userId;
    let value = e.value;
    let a = value === WordQuizWidget.VALUE_KEY_LIKE ? this._likeWindowPool : this._dislikeWindowPool;
    let s =
      value === WordQuizWidget.VALUE_KEY_LIKE ? WordQuizWidget.ASSET_NAME_LIKE : WordQuizWidget.ASSET_NAME_DISLIKE;
    let o = `${this._pollId}_${userId}_${s}`;
    let d = null;
    if (a.length > 0) d = a.pop() ?? null;
    else {
      let content = this.assets?.getAssetByName(s)?.content;
      d = content != null ? this.windowManager?.buildFromXML(content) : null;
    }
    if (d == null) return;
    d.name = o;
    this._answerWindows.push(d);
    this._showSignCounters[o] =
      this._showResultTime + WordQuizWidget.SIGN_FADE_IN_TIME + WordQuizWidget.SIGN_FADE_OUT_TIME;
    let avatarRect = this.getAvatarRect(userId);
    if (avatarRect != null) {
      d.x = avatarRect.left + 20;
      d.y = avatarRect.top - 20;
    }
    if (this._locationTimer == null) {
      this._locationTimer = new Timer(WordQuizWidget.UPDATE_FREQUENCY);
      this._locationTimer.addEventListener(TimerEvent.TIMER, this.onLocationTimer);
      this._locationTimer.start();
    }
    let childByName = d.getChildByName("colored");
    if (childByName != null) {
      childByName.blend = 0;
    }
  }, "answeredQuestion");
  onLocationTimer = __name((e) => {
    for (let t of this._answerWindows) {
      if (t == null) continue;
      let r = String(t.name).split("_");
      if (r.length > 1) {
        let a = Number.parseInt(r[1] ?? "-1", 10);
        let avatarRect = this.getAvatarRect(a);
        if (avatarRect != null) {
          t.x = avatarRect.left + 29;
          t.y = avatarRect.top - 11;
        } else {
          this.poolWindow(t.name);
          continue;
        }
        this.handleSignWindowVisibility(t);
      }
    }
  }, "onLocationTimer");
  handleSignWindowVisibility(event) {
    let childByName = event.getChildByName("colored");
    let childByName2 = event.getChildByName("button_like");
    if (!(event.name in this._showSignCounters) || childByName == null || childByName2 == null) return;
    let a = this._showSignCounters[event.name];
    a -= WordQuizWidget.UPDATE_FREQUENCY;
    this._showSignCounters[event.name] = a;
    if (a > this._showResultTime + WordQuizWidget.SIGN_FADE_OUT_TIME) {
      let s = (WordQuizWidget.SIGN_FADE_IN_TIME / WordQuizWidget.UPDATE_FREQUENCY) * 0.01;
      childByName.blend += s;
      childByName2.blend = childByName.blend;
    } else if (a > WordQuizWidget.SIGN_FADE_OUT_TIME) {
      childByName.blend = 1;
      childByName2.blend = 1;
    } else if (a < WordQuizWidget.SIGN_FADE_OUT_TIME && a > 0) {
      let s = WordQuizWidget.SIGN_FADE_OUT_TIME / WordQuizWidget.UPDATE_FREQUENCY;
      event.blend -= s * 0.01;
      event.y -= 20 + (70 - event.blend * 120);
    } else if (a < 0) {
      event.y -= 20 + (70 - event.blend * 120);
      this.poolWindow(event.name);
    }
  }
  getAvatarRect(e) {
    if (
      this.handler.containerRef?.roomSession == null ||
      this.handler.containerRef.roomEngine == null ||
      this.handler.containerRef.roomSessionManager == null
    )
      return null;
    let roomId = this.handler.containerRef.roomSession.roomId;
    let userData = this.handler.containerRef.roomSessionManager.getSession(roomId)?.userDataManager.getUserData(e);
    return userData == null
      ? null
      : this.handler.containerRef.roomEngine.getRoomObjectBoundingRectangle(
          roomId,
          userData.roomObjectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
          this.handler.containerRef.getFirstCanvasId(),
        );
  }
  onCountdownDownTimer = __name((e) => {
    if (this._wordQuizWidgetCountdownTimer != null) {
      this._countdown -= 1;
      this._view?.updateCounter(String(this._countdown));
      if (this._countdown === 0) {
        this.clearTimers();
        this._view?.removeWindow();
      }
    }
  }, "onCountdownDownTimer");
  showNewQuestion(e, t) {
    if (e != null) {
      this._view?.createWindow(WordQuizView.STATE_QUESTION, String(e.content ?? ""));
      this._countdown = 4;
      if (t > 0) {
        this._wordQuizWidgetCountdownTimer = new Timer(1e3);
        this._countdown = Math.floor(t / 1e3);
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
  sendAnswer(e) {
    this._view?.removeWindow();
    if (this._answerSent) return;
    let roomWidgetPollMessage = new RoomWidgetPollMessage(RoomWidgetPollMessage.ANSWER, this._pollId);
    roomWidgetPollMessage.questionId = Number(this._question?.id ?? 0);
    roomWidgetPollMessage.answers = [String(e)];
    this.messageListener?.processWidgetMessage(roomWidgetPollMessage);
    this._answerSent = true;
    this._view?.createWindow(WordQuizView.STATE_RESULT);
  }
};
