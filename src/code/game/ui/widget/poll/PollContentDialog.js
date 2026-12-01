var PollContentDialog = class {
  constructor(e, t, r, a, s) {
    this._id = e;
    this._pollQuestions = r;
    this._widget = a;
    this._npsPoll = s;
    this.answerableQuestionCount();
    let o = this._widget?.assets?.getAssetByName("poll_question");
    if (
      o?.content == null ||
      ((this._window = this._widget?.windowManager?.buildFromXML(o.content)), this._window == null)
    )
      return;
    let d = this._window.findChildByName("poll_question_headline");
    if (d != null) {
      d.text = t;
    }
    this._window.center();
    this._window.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this._window.findChildByName("poll_question_button_ok")?.addEventListener(WindowMouseEvent.CLICK, this.onOk);
    this._window.findChildByName("poll_question_cancel")?.addEventListener(WindowMouseEvent.CLICK, this.onCancel);
  }
  static {
    __name(this, "PollContentDialog");
  }
  _disposed = false;
  _window = null;
  _cancelConfirmWindow = null;
  _started = false;
  _question = -1;
  _answerableQuestionCount = 0;
  _parentQuestionIndex = -1;
  _nextQuestionCategory = 0;
  _currentQuestion = null;
  get disposed() {
    return this._disposed;
  }
  start() {
    if (!this._started) {
      this._started = true;
      this.nextQuestion();
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._window?.dispose();
      this._window = null;
      this._cancelConfirmWindow?.dispose();
      this._cancelConfirmWindow = null;
      this._widget = null;
      this._pollQuestions = null;
    }
  }
  onClose = __name((e) => {
    this.showCancelConfirm();
  }, "onClose");
  onOk = __name((e) => {
    this.answerPollQuestion();
  }, "onOk");
  onCancel = __name((e) => {
    this.showCancelConfirm();
  }, "onCancel");
  nextQuestion() {
    this._currentQuestion = this.getNextQuestion();
    if (this._currentQuestion == null) {
      this._widget?.pollFinished(this._id);
      return;
    }
    if (this._window == null) return;
    let e = this._window.findChildByName("poll_question_text");
    if (e != null) {
      e.text = this._currentQuestion.questionText;
    }
    let t = this._window.findChildByName("poll_question_number");
    if (t != null) {
      t.text = "${poll_question_number}";
      let s = t.text;
      s = s.replace("%number%", String(this._question + 1));
      s = s.replace("%count%", String(this._answerableQuestionCount));
      t.text = s;
    }
    let r = this._window.findChildByName("poll_question_answer_container");
    if (r != null) {
      for (; r.numChildren > 0;) r.getChildAt(0)?.dispose();
      r.invalidate();
    }
    switch (this._currentQuestion.questionType) {
      case PollQuestionTypeEnum.RADIOBUTTON:
        this.populateRadionButtonType(r, this._currentQuestion.questionChoices);
        break;
      case PollQuestionTypeEnum.CHECKBOX:
        this.populateCheckBoxType(r, this._currentQuestion.questionChoices);
        break;
      case PollQuestionTypeEnum.TEXT_LINE:
        this.populateTextLineType(r);
        break;
      case PollQuestionTypeEnum.TEXT_AREA:
        this.populateTextAreaType(r);
        break;
      default:
        this.nextQuestion();
        break;
    }
    let a = this._window.findChildByName("poll_content_wrapper");
    if (a != null) {
      let s = a.scrollableRegion.height - a.visibleRegion.height;
      this._window.height += s;
      this._window.center();
    }
  }
  getNextQuestion() {
    if (this._pollQuestions == null) return null;
    if (this._npsPoll && this._parentQuestionIndex >= 0 && this._nextQuestionCategory !== PollQuestion.CATEGORY_NONE) {
      let e = this._pollQuestions[this._parentQuestionIndex] ?? null;
      for (let t of e?.children ?? [])
        if (t != null && t.questionCategory === this._nextQuestionCategory) {
          this._parentQuestionIndex = -1;
          return t;
        }
    }
    this._question += 1;
    return this._question < this._pollQuestions.length
      ? ((this._parentQuestionIndex = this._question), this._pollQuestions[this._question] ?? null)
      : null;
  }
  populateRadionButtonType(e, t) {
    let r = this._widget?.assets?.getAssetByName("poll_answer_radiobutton_input");
    if (r?.content == null || e == null) return;
    let a = this._widget?.windowManager?.buildFromXML(r.content);
    if (a != null) {
      this.populateSelectionList(t, a);
      e.addChild(a);
    }
  }
  resolveRadionButtonTypeAnswer(e) {
    let t = [];
    let a = this._window?.findChildByName("poll_answer_selector")?.getSelected();
    if (a != null) {
      let s = e.questionChoices[a.id] ?? null;
      if (s != null) {
        this._nextQuestionCategory = this._npsPoll ? s.choiceType : PollQuestion.CATEGORY_NONE;
        t.push(s.value);
      }
    }
    return t;
  }
  populateCheckBoxType(e, t) {
    let r = this._widget?.assets?.getAssetByName("poll_answer_checkbox_input");
    if (r?.content == null || e == null) return;
    let a = this._widget?.windowManager?.buildFromXML(r.content);
    if (a != null) {
      this.populateSelectionList(t, a);
      e.addChild(a);
    }
  }
  resolveCheckBoxTypeAnswer(e) {
    let t = [];
    let r = this._window?.findChildByName("poll_answer_itemlist");
    if (r != null)
      for (let a = 0; a < r.numListItems; a += 1)
        if (
          r.getListItemAt(a)?.findChildByName("poll_answer_checkbox")?.testStateFlag(WindowState.WINDOW_STATE_SELECTED)
        ) {
          t.push(e.questionChoices[a].value);
        }
    return t;
  }
  populateSelectionList(e, t) {
    let r = t.findChildByName("poll_answer_itemlist");
    if (r == null) return;
    let a = t.findChildByName("poll_answer_entity");
    if (a != null) {
      for (let s = 1; s < e.length; s += 1) r.addListItem(a.clone());
      for (let s = 0; s < e.length; s += 1) {
        a = r.getListItemAt(s);
        let o = a?.findChildByName("poll_answer_entity_text");
        if (o != null) {
          o.text = e[s].choiceText;
        }
        let d = a?.findChildByTag("POLL_SELECTABLE_ITEM");
        if (d != null) {
          d.id = s;
        }
      }
    }
  }
  populateTextLineType(e) {
    let t = this._widget?.assets?.getAssetByName("poll_answer_text_input");
    if (t?.content == null || e == null) return;
    let r = this._widget?.windowManager?.buildFromXML(t.content);
    if (r != null) {
      e.addChild(r);
    }
  }
  resolveTextLineTypeAnswer() {
    return [this._window?.findChildByName("poll_answer_input")?.text ?? ""];
  }
  populateTextAreaType(e) {
    this.populateTextLineType(e);
  }
  resolveTextAreaTypeAnswer() {
    return this.resolveTextLineTypeAnswer();
  }
  cancelPoll() {
    this._widget?.pollCancelled(this._id);
  }
  answerPollQuestion() {
    let e =
      this._npsPoll && this._currentQuestion != null
        ? this._currentQuestion
        : (this._pollQuestions?.[this._question] ?? null);
    if (e == null) return;
    let t;
    switch (((this._nextQuestionCategory = PollQuestion.CATEGORY_NONE), e.questionType)) {
      case PollQuestionTypeEnum.RADIOBUTTON:
        t = this.resolveRadionButtonTypeAnswer(e);
        break;
      case PollQuestionTypeEnum.CHECKBOX:
        t = this.resolveCheckBoxTypeAnswer(e);
        if (t.length < 0) {
          this.showAlert("${poll_alert_answer_missing}");
          return;
        }
        if (t.length > e.questionChoices.length) {
          this.showAlert("${poll_alert_invalid_selection}");
          return;
        }
        break;
      case PollQuestionTypeEnum.TEXT_LINE:
        t = this.resolveTextLineTypeAnswer();
        break;
      case PollQuestionTypeEnum.TEXT_AREA:
        t = this.resolveTextAreaTypeAnswer();
        break;
      default:
        return;
    }
    let r = [];
    let a = new RoomWidgetPollMessage(RoomWidgetPollMessage.ANSWER, this._id);
    a.questionId = e.questionId;
    if (e.questionChoices.length > 0) for (let s of t) r.push(s);
    else r.push(t);
    a.answers = r;
    this._widget?.messageListener?.processWidgetMessage(a);
    this.nextQuestion();
  }
  showCancelConfirm() {
    if (this._cancelConfirmWindow != null) return;
    let e = this._widget?.assets?.getAssetByName("poll_cancel_confirm");
    if (e?.content != null) {
      this._cancelConfirmWindow = this._widget?.windowManager?.buildFromXML(e.content, 2);
      if (this._cancelConfirmWindow != null) {
        this._cancelConfirmWindow.center();
        this._cancelConfirmWindow
          .findChildByName("header_button_close")
          ?.addEventListener(WindowMouseEvent.CLICK, this.onCancelPollClose);
        this._cancelConfirmWindow
          .findChildByName("poll_cancel_confirm_button_ok")
          ?.addEventListener(WindowMouseEvent.CLICK, this.onCancelPollOk);
        this._cancelConfirmWindow
          .findChildByName("poll_cancel_confirm_button_cancel")
          ?.addEventListener(WindowMouseEvent.CLICK, this.onCancelPollCancel);
      }
    }
  }
  hideCancelConfirm() {
    this._cancelConfirmWindow?.dispose();
    this._cancelConfirmWindow = null;
  }
  onCancelPollClose = __name((e) => {
    this.hideCancelConfirm();
  }, "onCancelPollClose");
  onCancelPollOk = __name((e) => {
    this.hideCancelConfirm();
    this.cancelPoll();
  }, "onCancelPollOk");
  onCancelPollCancel = __name((e) => {
    this.hideCancelConfirm();
  }, "onCancelPollCancel");
  answerableQuestionCount() {
    this._answerableQuestionCount = this._pollQuestions?.length ?? 0;
    for (let e of this._pollQuestions ?? [])
      if (e.children.length > 0) {
        this._answerableQuestionCount += 1;
      }
  }
  showAlert(e) {
    this._widget?.windowManager?.alert("${win_error}", e, 0, (t, r) => {
      t.dispose();
    });
  }
};
