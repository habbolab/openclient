var PollContentDialog = class {
  constructor(e, t, pollQuestions, widget, npsPoll) {
    this._id = e;
    this._pollQuestions = pollQuestions;
    this._widget = widget;
    this._npsPoll = npsPoll;
    this.answerableQuestionCount();
    let assetByName = this._widget?.assets?.getAssetByName("poll_question");
    if (
      assetByName?.content == null ||
      ((this._window = this._widget?.windowManager?.buildFromXML(assetByName.content)), this._window == null)
    )
      return;
    let childByName = this._window.findChildByName("poll_question_headline");
    if (childByName != null) {
      childByName.text = t;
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
    let childByName = this._window.findChildByName("poll_question_text");
    if (childByName != null) {
      childByName.text = this._currentQuestion.questionText;
    }
    let childByName2 = this._window.findChildByName("poll_question_number");
    if (childByName2 != null) {
      childByName2.text = "${poll_question_number}";
      let s = childByName2.text;
      s = s.replace("%number%", String(this._question + 1));
      s = s.replace("%count%", String(this._answerableQuestionCount));
      childByName2.text = s;
    }
    let childByName3 = this._window.findChildByName("poll_question_answer_container");
    if (childByName3 != null) {
      for (; childByName3.numChildren > 0;) childByName3.getChildAt(0)?.dispose();
      childByName3.invalidate();
    }
    switch (this._currentQuestion.questionType) {
      case PollQuestionTypeEnum.RADIOBUTTON:
        this.populateRadionButtonType(childByName3, this._currentQuestion.questionChoices);
        break;
      case PollQuestionTypeEnum.CHECKBOX:
        this.populateCheckBoxType(childByName3, this._currentQuestion.questionChoices);
        break;
      case PollQuestionTypeEnum.TEXT_LINE:
        this.populateTextLineType(childByName3);
        break;
      case PollQuestionTypeEnum.TEXT_AREA:
        this.populateTextAreaType(childByName3);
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
    let assetByName = this._widget?.assets?.getAssetByName("poll_answer_radiobutton_input");
    if (assetByName?.content == null || e == null) return;
    let a = this._widget?.windowManager?.buildFromXML(assetByName.content);
    if (a != null) {
      this.populateSelectionList(t, a);
      e.addChild(a);
    }
  }
  resolveRadionButtonTypeAnswer(pollQuestion) {
    let t = [];
    let selected = this._window?.findChildByName("poll_answer_selector")?.getSelected();
    if (selected != null) {
      let s = pollQuestion.questionChoices[selected.id] ?? null;
      if (s != null) {
        this._nextQuestionCategory = this._npsPoll ? s.choiceType : PollQuestion.CATEGORY_NONE;
        t.push(s.value);
      }
    }
    return t;
  }
  populateCheckBoxType(e, t) {
    let assetByName = this._widget?.assets?.getAssetByName("poll_answer_checkbox_input");
    if (assetByName?.content == null || e == null) return;
    let a = this._widget?.windowManager?.buildFromXML(assetByName.content);
    if (a != null) {
      this.populateSelectionList(t, a);
      e.addChild(a);
    }
  }
  resolveCheckBoxTypeAnswer(pollQuestion) {
    let t = [];
    let childByName = this._window?.findChildByName("poll_answer_itemlist");
    if (childByName != null)
      for (let i = 0; i < childByName.numListItems; i += 1)
        if (
          childByName
            .getListItemAt(i)
            ?.findChildByName("poll_answer_checkbox")
            ?.testStateFlag(WindowState.WINDOW_STATE_SELECTED)
        ) {
          t.push(pollQuestion.questionChoices[i].value);
        }
    return t;
  }
  populateSelectionList(e, t) {
    let childByName = t.findChildByName("poll_answer_itemlist");
    if (childByName == null) return;
    let a = t.findChildByName("poll_answer_entity");
    if (a != null) {
      for (let i = 1; i < e.length; i += 1) childByName.addListItem(a.clone());
      for (let i = 0; i < e.length; i += 1) {
        a = childByName.getListItemAt(i);
        let childByName2 = a?.findChildByName("poll_answer_entity_text");
        if (childByName2 != null) {
          childByName2.text = e[i].choiceText;
        }
        let childByTag = a?.findChildByTag("POLL_SELECTABLE_ITEM");
        if (childByTag != null) {
          childByTag.id = i;
        }
      }
    }
  }
  populateTextLineType(e) {
    let assetByName = this._widget?.assets?.getAssetByName("poll_answer_text_input");
    if (assetByName?.content == null || e == null) return;
    let r = this._widget?.windowManager?.buildFromXML(assetByName.content);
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
    let roomWidgetPollMessage = new RoomWidgetPollMessage(RoomWidgetPollMessage.ANSWER, this._id);
    roomWidgetPollMessage.questionId = e.questionId;
    if (e.questionChoices.length > 0) for (let s of t) r.push(s);
    else r.push(t);
    roomWidgetPollMessage.answers = r;
    this._widget?.messageListener?.processWidgetMessage(roomWidgetPollMessage);
    this.nextQuestion();
  }
  showCancelConfirm() {
    if (this._cancelConfirmWindow != null) return;
    let assetByName = this._widget?.assets?.getAssetByName("poll_cancel_confirm");
    if (assetByName?.content != null) {
      this._cancelConfirmWindow = this._widget?.windowManager?.buildFromXML(assetByName.content, 2);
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
