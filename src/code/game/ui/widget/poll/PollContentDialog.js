var PollContentDialog = class {
  constructor(pollId, headline, pollQuestions, widget, npsPoll) {
    this._id = pollId;
    this._pollQuestions = pollQuestions;
    this._widget = widget;
    this._npsPoll = npsPoll;
    this.answerableQuestionCount();
    let pollQuestion = this._widget?.assets?.getAssetByName("poll_question");
    if (
      pollQuestion?.content == null ||
      ((this._window = this._widget?.windowManager?.buildFromXML(pollQuestion.content)), this._window == null)
    )
      return;
    let pollQuestionHeadline = this._window.findChildByName("poll_question_headline");
    if (pollQuestionHeadline != null) {
      pollQuestionHeadline.text = headline;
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
  onClose = __name((event) => {
    this.showCancelConfirm();
  }, "onClose");
  onOk = __name((event) => {
    this.answerPollQuestion();
  }, "onOk");
  onCancel = __name((event) => {
    this.showCancelConfirm();
  }, "onCancel");
  nextQuestion() {
    this._currentQuestion = this.getNextQuestion();
    if (this._currentQuestion == null) {
      this._widget?.pollFinished(this._id);
      return;
    }
    if (this._window == null) return;
    let pollQuestionText = this._window.findChildByName("poll_question_text");
    if (pollQuestionText != null) {
      pollQuestionText.text = this._currentQuestion.questionText;
    }
    let pollQuestionNumber = this._window.findChildByName("poll_question_number");
    if (pollQuestionNumber != null) {
      pollQuestionNumber.text = "${poll_question_number}";
      let questionNumberText = pollQuestionNumber.text;
      questionNumberText = questionNumberText.replace("%number%", String(this._question + 1));
      questionNumberText = questionNumberText.replace("%count%", String(this._answerableQuestionCount));
      pollQuestionNumber.text = questionNumberText;
    }
    let pollQuestionAnswerContainer = this._window.findChildByName("poll_question_answer_container");
    if (pollQuestionAnswerContainer != null) {
      for (; pollQuestionAnswerContainer.numChildren > 0;) pollQuestionAnswerContainer.getChildAt(0)?.dispose();
      pollQuestionAnswerContainer.invalidate();
    }
    switch (this._currentQuestion.questionType) {
      case PollQuestionTypeEnum.RADIOBUTTON:
        this.populateRadionButtonType(pollQuestionAnswerContainer, this._currentQuestion.questionChoices);
        break;
      case PollQuestionTypeEnum.CHECKBOX:
        this.populateCheckBoxType(pollQuestionAnswerContainer, this._currentQuestion.questionChoices);
        break;
      case PollQuestionTypeEnum.TEXT_LINE:
        this.populateTextLineType(pollQuestionAnswerContainer);
        break;
      case PollQuestionTypeEnum.TEXT_AREA:
        this.populateTextAreaType(pollQuestionAnswerContainer);
        break;
      default:
        this.nextQuestion();
        break;
    }
    let contentWrapper = this._window.findChildByName("poll_content_wrapper");
    if (contentWrapper != null) {
      let heightDelta = contentWrapper.scrollableRegion.height - contentWrapper.visibleRegion.height;
      this._window.height += heightDelta;
      this._window.center();
    }
  }
  getNextQuestion() {
    if (this._pollQuestions == null) return null;
    if (this._npsPoll && this._parentQuestionIndex >= 0 && this._nextQuestionCategory !== PollQuestion.CATEGORY_NONE) {
      let parentQuestion = this._pollQuestions[this._parentQuestionIndex] ?? null;
      for (let childQuestion of parentQuestion?.children ?? [])
        if (childQuestion != null && childQuestion.questionCategory === this._nextQuestionCategory) {
          this._parentQuestionIndex = -1;
          return childQuestion;
        }
    }
    this._question += 1;
    return this._question < this._pollQuestions.length
      ? ((this._parentQuestionIndex = this._question), this._pollQuestions[this._question] ?? null)
      : null;
  }
  populateRadionButtonType(container, choices) {
    let pollAnswerRadiobuttonInput = this._widget?.assets?.getAssetByName("poll_answer_radiobutton_input");
    if (pollAnswerRadiobuttonInput?.content == null || container == null) return;
    let inputWindow = this._widget?.windowManager?.buildFromXML(pollAnswerRadiobuttonInput.content);
    if (inputWindow != null) {
      this.populateSelectionList(choices, inputWindow);
      container.addChild(inputWindow);
    }
  }
  resolveRadionButtonTypeAnswer(pollQuestion) {
    let answers = [];
    let selected = this._window?.findChildByName("poll_answer_selector")?.getSelected();
    if (selected != null) {
      let choice = pollQuestion.questionChoices[selected.id] ?? null;
      if (choice != null) {
        this._nextQuestionCategory = this._npsPoll ? choice.choiceType : PollQuestion.CATEGORY_NONE;
        answers.push(choice.value);
      }
    }
    return answers;
  }
  populateCheckBoxType(container, choices) {
    let pollAnswerCheckboxInput = this._widget?.assets?.getAssetByName("poll_answer_checkbox_input");
    if (pollAnswerCheckboxInput?.content == null || container == null) return;
    let inputWindow = this._widget?.windowManager?.buildFromXML(pollAnswerCheckboxInput.content);
    if (inputWindow != null) {
      this.populateSelectionList(choices, inputWindow);
      container.addChild(inputWindow);
    }
  }
  resolveCheckBoxTypeAnswer(pollQuestion) {
    let answers = [];
    let pollAnswerItemlist = this._window?.findChildByName("poll_answer_itemlist");
    if (pollAnswerItemlist != null)
      for (let i = 0; i < pollAnswerItemlist.numListItems; i += 1)
        if (
          pollAnswerItemlist
            .getListItemAt(i)
            ?.findChildByName("poll_answer_checkbox")
            ?.testStateFlag(WindowState.WINDOW_STATE_SELECTED)
        ) {
          answers.push(pollQuestion.questionChoices[i].value);
        }
    return answers;
  }
  populateSelectionList(choices, inputWindow) {
    let pollAnswerItemlist = inputWindow.findChildByName("poll_answer_itemlist");
    if (pollAnswerItemlist == null) return;
    let entity = inputWindow.findChildByName("poll_answer_entity");
    if (entity != null) {
      for (let i = 1; i < choices.length; i += 1) pollAnswerItemlist.addListItem(entity.clone());
      for (let i = 0; i < choices.length; i += 1) {
        entity = pollAnswerItemlist.getListItemAt(i);
        let pollAnswerEntityText = entity?.findChildByName("poll_answer_entity_text");
        if (pollAnswerEntityText != null) {
          pollAnswerEntityText.text = choices[i].choiceText;
        }
        let pollSelectableItem = entity?.findChildByTag("POLL_SELECTABLE_ITEM");
        if (pollSelectableItem != null) {
          pollSelectableItem.id = i;
        }
      }
    }
  }
  populateTextLineType(container) {
    let pollAnswerTextInput = this._widget?.assets?.getAssetByName("poll_answer_text_input");
    if (pollAnswerTextInput?.content == null || container == null) return;
    let inputWindow = this._widget?.windowManager?.buildFromXML(pollAnswerTextInput.content);
    if (inputWindow != null) {
      container.addChild(inputWindow);
    }
  }
  resolveTextLineTypeAnswer() {
    return [this._window?.findChildByName("poll_answer_input")?.text ?? ""];
  }
  populateTextAreaType(container) {
    this.populateTextLineType(container);
  }
  resolveTextAreaTypeAnswer() {
    return this.resolveTextLineTypeAnswer();
  }
  cancelPoll() {
    this._widget?.pollCancelled(this._id);
  }
  answerPollQuestion() {
    let question =
      this._npsPoll && this._currentQuestion != null
        ? this._currentQuestion
        : (this._pollQuestions?.[this._question] ?? null);
    if (question == null) return;
    let answers;
    switch (((this._nextQuestionCategory = PollQuestion.CATEGORY_NONE), question.questionType)) {
      case PollQuestionTypeEnum.RADIOBUTTON:
        answers = this.resolveRadionButtonTypeAnswer(question);
        break;
      case PollQuestionTypeEnum.CHECKBOX:
        answers = this.resolveCheckBoxTypeAnswer(question);
        if (answers.length < 0) {
          this.showAlert("${poll_alert_answer_missing}");
          return;
        }
        if (answers.length > question.questionChoices.length) {
          this.showAlert("${poll_alert_invalid_selection}");
          return;
        }
        break;
      case PollQuestionTypeEnum.TEXT_LINE:
        answers = this.resolveTextLineTypeAnswer();
        break;
      case PollQuestionTypeEnum.TEXT_AREA:
        answers = this.resolveTextAreaTypeAnswer();
        break;
      default:
        return;
    }
    let answerList = [];
    let roomWidgetPollMessage = new RoomWidgetPollMessage(RoomWidgetPollMessage.ANSWER, this._id);
    roomWidgetPollMessage.questionId = question.questionId;
    if (question.questionChoices.length > 0) for (let answer of answers) answerList.push(answer);
    else answerList.push(answers);
    roomWidgetPollMessage.answers = answerList;
    this._widget?.messageListener?.processWidgetMessage(roomWidgetPollMessage);
    this.nextQuestion();
  }
  showCancelConfirm() {
    if (this._cancelConfirmWindow != null) return;
    let pollCancelConfirm = this._widget?.assets?.getAssetByName("poll_cancel_confirm");
    if (pollCancelConfirm?.content != null) {
      this._cancelConfirmWindow = this._widget?.windowManager?.buildFromXML(pollCancelConfirm.content, 2);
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
  onCancelPollClose = __name((event) => {
    this.hideCancelConfirm();
  }, "onCancelPollClose");
  onCancelPollOk = __name((event) => {
    this.hideCancelConfirm();
    this.cancelPoll();
  }, "onCancelPollOk");
  onCancelPollCancel = __name((event) => {
    this.hideCancelConfirm();
  }, "onCancelPollCancel");
  answerableQuestionCount() {
    this._answerableQuestionCount = this._pollQuestions?.length ?? 0;
    for (let question of this._pollQuestions ?? [])
      if (question.children.length > 0) {
        this._answerableQuestionCount += 1;
      }
  }
  showAlert(message) {
    this._widget?.windowManager?.alert("${win_error}", message, 0, (alertDialog, dialogEvent) => {
      alertDialog.dispose();
    });
  }
};
