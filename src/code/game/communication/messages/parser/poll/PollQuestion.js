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
  set questionId(e) {
    this._questionId = e;
  }
  get questionType() {
    return this._questionType;
  }
  set questionType(e) {
    this._questionType = e;
  }
  get sortOrder() {
    return this._sortOrder;
  }
  set sortOrder(e) {
    this._sortOrder = e;
  }
  get questionText() {
    return this._questionText;
  }
  set questionText(e) {
    this._questionText = e;
  }
  get questionCategory() {
    return this._questionCategory;
  }
  set questionCategory(e) {
    this._questionCategory = e;
  }
  get questionAnswerType() {
    return this._questionAnswerType;
  }
  set questionAnswerType(e) {
    this._questionAnswerType = e;
  }
  get questionAnswerCount() {
    return this._questionAnswerCount;
  }
  set questionAnswerCount(e) {
    this._questionAnswerCount = e;
  }
  get children() {
    return this._children;
  }
  set children(e) {
    this._children = e;
  }
  get questionChoices() {
    return this._questionChoices;
  }
  set questionChoices(e) {
    this._questionChoices = e;
  }
};
