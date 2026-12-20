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
  onQuizData = __name((messageEvent) => {
    let parser = ClassUtils.getParserAs(messageEvent, QuizDataMessageParser);
    if (parser != null) {
      this._habboHelp?.closeHabboWay();
      this._habboHelp?.closeSafetyBooklet();
      this.showWindow(parser.quizCode ?? "", parser.questionIds ?? []);
    }
  }, "onQuizData");
  onQuizResults = __name((messageEvent) => {
    let parser = ClassUtils.getParserAs(messageEvent, QuizResultsMessageParser);
    if (parser != null) {
      this._questionIdsForWrongAnswers = parser.questionIdsForWrongAnswers ?? [];
      if (this._questionIdsForWrongAnswers.length === 0) {
        this.showPage(HabboWayQuizController.PAGE_SUCCESS);
      } else {
        this.showPage(HabboWayQuizController.PAGE_FAILURE);
      }
    }
  }, "onQuizResults");
  showWindow(quizCode, questionIds) {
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
    this._questionIds = [...questionIds];
    this._selectedAnswers = new Array(this.questionCount).fill(null);
    this._answerOrders = new Array(this.questionCount).fill(null).map(() => []);
    this.setCurrentQuestion(0);
    let explanationContainer = this._analysisItemTemplate?.getListItemByName("explanation_container");
    switch (this._quizCode) {
      case HabboWayQuizController.HABBO_WAY_QUIZ_CODE:
        this._window.findChildByName("question_illustration").assetUri =
          "${image.library.url}habboway/quiz_question.png";
        this._window.findChildByName("indicator_image").assetUri = "help_habboway_dove_on";
        this._window.findChildByName("success_illustration").assetUri = "${image.library.url}habboway/quiz_success.png";
        (explanationContainer?.findChildByName("explanation_illustration")).assetUri = "help_habboway_dove_quizz";
        break;
      case HabboWayQuizController.SAFETY_QUIZ_CODE:
        this._window.findChildByName("question_illustration").assetUri =
          "${image.library.url}safetyquiz/question_illustration.png";
        this._window.findChildByName("indicator_image").assetUri = "${image.library.url}safetyquiz/safety_on.png";
        this._window.findChildByName("failure_illustration").assetUri =
          "${image.library.url}safetyquiz/result_failure.png";
        this._window.findChildByName("success_illustration").assetUri =
          "${image.library.url}safetyquiz/result_success.png";
        (explanationContainer?.findChildByName("explanation_illustration")).assetUri =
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
  showPage(page) {
    if (this._window == null) return;
    this._window.findChildByName("question_pane").visible = page === HabboWayQuizController.PAGE_QUESTION;
    this._window.findChildByName("success_pane").visible = page === HabboWayQuizController.PAGE_SUCCESS;
    this._window.findChildByName("failure_pane").visible = page === HabboWayQuizController.PAGE_FAILURE;
    if (this._analysisPane != null) {
      this._analysisPane.visible = page === HabboWayQuizController.PAGE_ANALYSIS;
    }
    this._window.findChildByName("prev_next_buttons").visible = page === HabboWayQuizController.PAGE_QUESTION;
    this._window.findChildByName("failure_buttons").visible = page === HabboWayQuizController.PAGE_FAILURE;
    this._window.findChildByName("exit_button_container").visible =
      page === HabboWayQuizController.PAGE_SUCCESS || page === HabboWayQuizController.PAGE_ANALYSIS;
    let topIndicator = this._window.findChildByName("top_indicator");
    let indicatorImage = this._window.findChildByName("indicator_image");
    switch (page) {
      case HabboWayQuizController.PAGE_QUESTION:
        this._window.caption = this.getFullLocalizationKey("question.title");
        indicatorImage.visible = true;
        topIndicator.visible = true;
        topIndicator.caption =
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
        indicatorImage.visible = false;
        topIndicator.visible = false;
        topIndicator.caption = "";
        break;
      case HabboWayQuizController.PAGE_FAILURE: {
        let correctCount = this._questionIds.length - this._questionIdsForWrongAnswers.length;
        this._window.caption = this.getFullLocalizationKey("failure.title");
        this._window.findChildByName("failure_advice").caption = this.getFullLocalizationKey("failure.advice");
        this._window.findChildByName("failure_results").caption =
          this._habboHelp?.localization?.getLocalizationWithParams(
            this.getRawLocalizationKey("failure.results"),
            "",
            "correct_count",
            correctCount.toString(),
            "total_count",
            this.questionCount.toString(),
          ) ?? "";
        indicatorImage.visible = false;
        topIndicator.visible = false;
        topIndicator.caption = "";
        break;
      }
      case HabboWayQuizController.PAGE_ANALYSIS:
        this._window.caption = this.getFullLocalizationKey("analysis.title");
        indicatorImage.visible = true;
        topIndicator.visible = true;
        topIndicator.caption = this.getFullLocalizationKey("analysis.top");
        for (let questionId of this._questionIdsForWrongAnswers) {
          let index = this._questionIds.indexOf(questionId);
          let selectedAnswer = this._selectedAnswers[index] ?? 0;
          let analysisItem = this._analysisItemTemplate?.clone();
          if (analysisItem == null) continue;
          let keyPrefix = `\${quiz.${this._quizCode}.`;
          let keySuffix = `.${questionId}.${selectedAnswer}}`;
          analysisItem.getListItemByName("question").caption = `${keyPrefix}question.${questionId}}`;
          let answerContainer = analysisItem.getListItemByName("answer_container");
          let explanationContainer = analysisItem.getListItemByName("explanation_container");
          let answer = answerContainer?.findChildByName("answer");
          let explanation = explanationContainer?.findChildByName("explanation");
          if (answer != null) {
            answer.caption = `${keyPrefix}answer${keySuffix}`;
          }
          if (explanation != null) {
            explanation.caption = `${keyPrefix}explanation${keySuffix}`;
          }
          this._analysisPane?.addListItem(analysisItem);
        }
        this._analysisPane
          ?.getListItemAt(this._analysisPane.numListItems - 1)
          ?.getListItemByName("separator")
          ?.dispose();
        break;
    }
  }
  onWindowEvent = __name((windowEvent, target) => {
    if (!(this._disposed || this._window == null || windowEvent.type !== WindowMouseEvent.CLICK)) {
      if ("select" in target) {
        let answer = target;
        this._selectedAnswers[this._currentQuestion] = Number(answer.name);
        this._window.findChildByName("next_dimmer").visible = false;
        return;
      }
      switch (target.name) {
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
          this._selectedAnswers.map((answer) => answer ?? 0),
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
    let questionId = this._questionIds[this._currentQuestion];
    let answers = [];
    let answerCount = 0;
    for (
      this._questionPane.findChildByName("question").caption = `\${quiz.${this._quizCode}.question.${questionId}}`;
      ;
      answerCount += 1
    ) {
      let localization =
        this._habboHelp?.localization?.getLocalization(
          `quiz.${this._quizCode}.answer.${questionId}.${answerCount}`,
          "",
        ) ?? "";
      if (localization.length <= 0) break;
      let answer = this._answerTemplate.clone();
      answer.caption = localization;
      answer.name = answerCount.toString();
      answers.push(answer);
    }
    if (this._answerOrders[this._currentQuestion].length === 0)
      for (let i = 0; i < answerCount; i += 1) {
        let answer = answers.splice(Math.trunc(Math.random() * answers.length), 1)[0];
        this._answerList.addSelectable(answer);
        this._answerOrders[this._currentQuestion].push(Number(answer.name));
      }
    else
      for (let answerIndex of this._answerOrders[this._currentQuestion])
        this._answerList.addSelectable(answers[answerIndex]);
    this._answerList.getSelectableByName(String(this._selectedAnswers[this._currentQuestion]))?.select();
  }
  get questionCount() {
    return this._questionIds.length;
  }
  getFullLocalizationKey(key) {
    return `\${${this.getRawLocalizationKey(key)}}`;
  }
  getRawLocalizationKey(key) {
    return this._quizCode === HabboWayQuizController.HABBO_WAY_QUIZ_CODE
      ? `habbo.way.quiz.${key}`
      : `quiz.${this._quizCode}.${key}`;
  }
};
