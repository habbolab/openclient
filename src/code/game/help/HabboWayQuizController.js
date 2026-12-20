var HabboWayQuizController = class HabboWayQuizController {
  constructor(habboHelp) {
    this._habboHelp = habboHelp;
    let communicationManager = this._habboHelp?.communicationManager;
    communicationManager?.addHabboConnectionMessageEvent(new QuizDataMessageEvent(this.onQuizData));
    communicationManager?.addHabboConnectionMessageEvent(new QuizResultsMessageEvent(this.onQuizResults));
  }
  static {
    __name(this, "HabboWayQuizController");
  }
  static HABBO_WAY_QUIZ_CODE = "HabboWay1";
  static SAFETY_QUIZ_CODE = "SafetyQuiz1";
  static PAGE_QUESTION = 1;
  static PAGE_SUCCESS = 2;
  static PAGE_FAILURE = 3;
  static PAGE_ANALYSIS = 4;
  _disposed = false;
  _modalDialog = null;
  _window = null;
  _questionPane = null;
  _answerList = null;
  _answerTemplate = null;
  _analysisPane = null;
  _analysisItemTemplate = null;
  _quizCode = "";
  _questionIds = [];
  _selectedAnswers = [];
  _answerOrders = [];
  _questionIdsForWrongAnswers = [];
  _currentQuestion = 0;
  dispose() {
    if (!this._disposed) {
      this._questionPane = null;
      this._answerList = null;
      this._answerTemplate?.dispose();
      this._answerTemplate = null;
      this._analysisPane = null;
      this._analysisItemTemplate?.dispose();
      this._analysisItemTemplate = null;
      this.closeWindow();
      this._habboHelp = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  showHabboWayQuiz() {
    this._habboHelp?.sendMessage(new GetQuizQuestionsComposer(HabboWayQuizController.HABBO_WAY_QUIZ_CODE));
  }
  showSafetyQuiz() {
    this._habboHelp?.sendMessage(new GetQuizQuestionsComposer(HabboWayQuizController.SAFETY_QUIZ_CODE));
  }
  onQuizData = __name((e) => {
    let t = ClassUtils.getParserAs(e, QuizDataMessageParser);
    if (t != null) {
      this._habboHelp?.closeHabboWay();
      this._habboHelp?.closeSafetyBooklet();
      this.showWindow(t.quizCode ?? "", t.questionIds ?? []);
    }
  }, "onQuizData");
  onQuizResults = __name((e) => {
    let t = ClassUtils.getParserAs(e, QuizResultsMessageParser);
    if (t != null) {
      this._questionIdsForWrongAnswers = t.questionIdsForWrongAnswers ?? [];
      if (this._questionIdsForWrongAnswers.length === 0) {
        this.showPage(HabboWayQuizController.PAGE_SUCCESS);
      } else {
        this.showPage(HabboWayQuizController.PAGE_FAILURE);
      }
    }
  }, "onQuizResults");
  showWindow(quizCode, t) {
    this.closeWindow();
    this._modalDialog = this._habboHelp?.getModalXmlWindow("habbo_way_quiz") ?? null;
    this._window = this._modalDialog?.rootWindow;
    if (this._window == null) return;
    this._window.procedure = this.onWindowEvent;
    this._questionPane = this._window.findChildByName("question_pane");
    this._answerList = this._questionPane?.findChildByName("answer_list");
    this._answerTemplate = this._answerList?.getSelectableAt(0) ?? null;
    if (this._answerTemplate != null) {
      this._answerList?.removeSelectable(this._answerTemplate);
    }
    this._analysisPane = this._window.findChildByName("analysis_pane");
    this._analysisItemTemplate = this._analysisPane?.getListItemAt(0) ?? null;
    this._analysisPane?.removeListItems();
    if (this._analysisPane != null) {
      this._analysisPane.spacing = 4;
    }
    this._quizCode = quizCode;
    this._questionIds = [...t];
    this._selectedAnswers = new Array(this.questionCount).fill(null);
    this._answerOrders = new Array(this.questionCount).fill(null).map(() => []);
    this.setCurrentQuestion(0);
    let listItemByName = this._analysisItemTemplate?.getListItemByName("explanation_container");
    switch (this._quizCode) {
      case HabboWayQuizController.HABBO_WAY_QUIZ_CODE:
        this._window.findChildByName("question_illustration").assetUri =
          "${image.library.url}habboway/quiz_question.png";
        this._window.findChildByName("indicator_image").assetUri = "help_habboway_dove_on";
        this._window.findChildByName("success_illustration").assetUri = "${image.library.url}habboway/quiz_success.png";
        (listItemByName?.findChildByName("explanation_illustration")).assetUri = "help_habboway_dove_quizz";
        break;
      case HabboWayQuizController.SAFETY_QUIZ_CODE:
        this._window.findChildByName("question_illustration").assetUri =
          "${image.library.url}safetyquiz/question_illustration.png";
        this._window.findChildByName("indicator_image").assetUri = "${image.library.url}safetyquiz/safety_on.png";
        this._window.findChildByName("failure_illustration").assetUri =
          "${image.library.url}safetyquiz/result_failure.png";
        this._window.findChildByName("success_illustration").assetUri =
          "${image.library.url}safetyquiz/result_success.png";
        (listItemByName?.findChildByName("explanation_illustration")).assetUri =
          "${image.library.url}safetyquiz/safety_on.png";
        break;
    }
    this.showPage(HabboWayQuizController.PAGE_QUESTION);
  }
  closeWindow() {
    this._window = null;
    this._modalDialog?.dispose();
    this._modalDialog = null;
  }
  showPage(e) {
    if (this._window == null) return;
    this._window.findChildByName("question_pane").visible = e === HabboWayQuizController.PAGE_QUESTION;
    this._window.findChildByName("success_pane").visible = e === HabboWayQuizController.PAGE_SUCCESS;
    this._window.findChildByName("failure_pane").visible = e === HabboWayQuizController.PAGE_FAILURE;
    if (this._analysisPane != null) {
      this._analysisPane.visible = e === HabboWayQuizController.PAGE_ANALYSIS;
    }
    this._window.findChildByName("prev_next_buttons").visible = e === HabboWayQuizController.PAGE_QUESTION;
    this._window.findChildByName("failure_buttons").visible = e === HabboWayQuizController.PAGE_FAILURE;
    this._window.findChildByName("exit_button_container").visible =
      e === HabboWayQuizController.PAGE_SUCCESS || e === HabboWayQuizController.PAGE_ANALYSIS;
    let childByName = this._window.findChildByName("top_indicator");
    let childByName2 = this._window.findChildByName("indicator_image");
    switch (e) {
      case HabboWayQuizController.PAGE_QUESTION:
        this._window.caption = this.getFullLocalizationKey("question.title");
        childByName2.visible = true;
        childByName.visible = true;
        childByName.caption =
          this._habboHelp?.localization?.getLocalizationWithParams(
            this.getRawLocalizationKey("question.page"),
            "",
            "current_page",
            String(this._currentQuestion + 1),
            "page_count",
            this.questionCount.toString(),
          ) ?? "";
        break;
      case HabboWayQuizController.PAGE_SUCCESS:
        this._window.caption = this.getFullLocalizationKey("success.title");
        this._window.findChildByName("failure_advice").caption = this.getFullLocalizationKey("failure.advice");
        this._window.findChildByName("success_results").caption =
          this._habboHelp?.localization?.getLocalizationWithParams(
            this.getRawLocalizationKey("success.results"),
            "",
            "question_count",
            this.questionCount.toString(),
          ) ?? "";
        childByName2.visible = false;
        childByName.visible = false;
        childByName.caption = "";
        break;
      case HabboWayQuizController.PAGE_FAILURE: {
        let a = this._questionIds.length - this._questionIdsForWrongAnswers.length;
        this._window.caption = this.getFullLocalizationKey("failure.title");
        this._window.findChildByName("failure_advice").caption = this.getFullLocalizationKey("failure.advice");
        this._window.findChildByName("failure_results").caption =
          this._habboHelp?.localization?.getLocalizationWithParams(
            this.getRawLocalizationKey("failure.results"),
            "",
            "correct_count",
            a.toString(),
            "total_count",
            this.questionCount.toString(),
          ) ?? "";
        childByName2.visible = false;
        childByName.visible = false;
        childByName.caption = "";
        break;
      }
      case HabboWayQuizController.PAGE_ANALYSIS:
        this._window.caption = this.getFullLocalizationKey("analysis.title");
        childByName2.visible = true;
        childByName.visible = true;
        childByName.caption = this.getFullLocalizationKey("analysis.top");
        for (let a of this._questionIdsForWrongAnswers) {
          let index = this._questionIds.indexOf(a);
          let o = this._selectedAnswers[index] ?? 0;
          let d = this._analysisItemTemplate?.clone();
          if (d == null) continue;
          let c = `\${quiz.${this._quizCode}.`;
          let f = `.${a}.${o}}`;
          d.getListItemByName("question").caption = `${c}question.${a}}`;
          let listItemByName = d.getListItemByName("answer_container");
          let listItemByName2 = d.getListItemByName("explanation_container");
          let childByName = listItemByName?.findChildByName("answer");
          let childByName2 = listItemByName2?.findChildByName("explanation");
          if (childByName != null) {
            childByName.caption = `${c}answer${f}`;
          }
          if (childByName2 != null) {
            childByName2.caption = `${c}explanation${f}`;
          }
          this._analysisPane?.addListItem(d);
        }
        this._analysisPane
          ?.getListItemAt(this._analysisPane.numListItems - 1)
          ?.getListItemByName("separator")
          ?.dispose();
        break;
    }
  }
  onWindowEvent = __name((e, t) => {
    if (!(this._disposed || this._window == null || e.type !== WindowMouseEvent.CLICK)) {
      if ("select" in t) {
        let r = t;
        this._selectedAnswers[this._currentQuestion] = Number(r.name);
        this._window.findChildByName("next_dimmer").visible = false;
        return;
      }
      switch (t.name) {
        case "header_button_close":
        case "exit_button":
          this.closeWindow();
          break;
        case "prev_button":
          this.setCurrentQuestion(this._currentQuestion - 1);
          break;
        case "next_button":
          this.setCurrentQuestion(this._currentQuestion + 1);
          break;
        case "review_button":
          this.showPage(HabboWayQuizController.PAGE_ANALYSIS);
          break;
      }
    }
  }, "onWindowEvent");
  setCurrentQuestion(currentQuestion) {
    if (currentQuestion >= this.questionCount) {
      this._habboHelp?.sendMessage(
        new PostQuizAnswersComposer(
          this._quizCode,
          this._selectedAnswers.map((s) => s ?? 0),
        ),
      );
      return;
    }
    if (
      currentQuestion < 0 ||
      this._window == null ||
      this._questionPane == null ||
      this._answerList == null ||
      this._answerTemplate == null
    )
      return;
    for (
      this._currentQuestion = currentQuestion,
        this._window.findChildByName("prev_dimmer").visible = currentQuestion <= 0,
        this._window.findChildByName("next_dimmer").visible = this._selectedAnswers[this._currentQuestion] == null,
        this._window.findChildByName("top_indicator").caption =
          this._habboHelp?.localization?.getLocalizationWithParams(
            this.getRawLocalizationKey("question.page"),
            "",
            "current_page",
            String(currentQuestion + 1),
            "page_count",
            this.questionCount.toString(),
          ) ?? "";
      this._answerList.numSelectables > 0;
    )
      this._answerList.removeSelectable(this._answerList.getSelectableAt(0))?.dispose();
    let t = this._questionIds[this._currentQuestion];
    let r = [];
    let a = 0;
    for (
      this._questionPane.findChildByName("question").caption = `\${quiz.${this._quizCode}.question.${t}}`;
      ;
      a += 1
    ) {
      let localization =
        this._habboHelp?.localization?.getLocalization(`quiz.${this._quizCode}.answer.${t}.${a}`, "") ?? "";
      if (localization.length <= 0) break;
      let o = this._answerTemplate.clone();
      o.caption = localization;
      o.name = a.toString();
      r.push(o);
    }
    if (this._answerOrders[this._currentQuestion].length === 0)
      for (let i = 0; i < a; i += 1) {
        let o = r.splice(Math.trunc(Math.random() * r.length), 1)[0];
        this._answerList.addSelectable(o);
        this._answerOrders[this._currentQuestion].push(Number(o.name));
      }
    else for (let s of this._answerOrders[this._currentQuestion]) this._answerList.addSelectable(r[s]);
    this._answerList.getSelectableByName(String(this._selectedAnswers[this._currentQuestion]))?.select();
  }
  get questionCount() {
    return this._questionIds.length;
  }
  getFullLocalizationKey(e) {
    return `\${${this.getRawLocalizationKey(e)}}`;
  }
  getRawLocalizationKey(e) {
    return this._quizCode === HabboWayQuizController.HABBO_WAY_QUIZ_CODE
      ? `habbo.way.quiz.${e}`
      : `quiz.${this._quizCode}.${e}`;
  }
};
