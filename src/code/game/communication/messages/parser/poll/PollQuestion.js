var PollQuestion = class {
  static {
    __name(this, "PollQuestion");
  }
  static CATEGORY_PROMOTER = 3;
  static CATEGORY_NONE = 0;
  static CATEGORY_PASSIVE = 2;
  static CATEGORY_DETRACTOR = 1;
  _questionId = 0;
  _questionType = 0;
  _sortOrder = 0;
  _questionCategory = 0;
  _questionText = "";
  _questionAnswerType = 0;
  _questionAnswerCount = 0;
  _children = [];
  _questionChoices = [];
  get questionId() {
    return this._questionId;
  }
  set questionId(questionId) {
    this._questionId = questionId;
  }
  get questionType() {
    return this._questionType;
  }
  set questionType(questionType) {
    this._questionType = questionType;
  }
  get sortOrder() {
    return this._sortOrder;
  }
  set sortOrder(sortOrder) {
    this._sortOrder = sortOrder;
  }
  get questionText() {
    return this._questionText;
  }
  set questionText(questionText) {
    this._questionText = questionText;
  }
  get questionCategory() {
    return this._questionCategory;
  }
  set questionCategory(questionCategory) {
    this._questionCategory = questionCategory;
  }
  get questionAnswerType() {
    return this._questionAnswerType;
  }
  set questionAnswerType(questionAnswerType) {
    this._questionAnswerType = questionAnswerType;
  }
  get questionAnswerCount() {
    return this._questionAnswerCount;
  }
  set questionAnswerCount(questionAnswerCount) {
    this._questionAnswerCount = questionAnswerCount;
  }
  get children() {
    return this._children;
  }
  set children(children) {
    this._children = children;
  }
  get questionChoices() {
    return this._questionChoices;
  }
  set questionChoices(questionChoices) {
    this._questionChoices = questionChoices;
  }
};
