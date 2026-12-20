var BodyView = class BodyView extends CategoryBaseView {
  static {
    __name(this, "BodyView");
  }
  static TAB_BOY = "tab_boy";
  static TAB_GIRL = "tab_girl";
  constructor(model) {
    super(model);
    this._currentCategoryId = AvatarFigurePartType.HEAD;
  }
  reset() {
    super.reset();
    this._currentCategoryId = AvatarFigurePartType.HEAD;
  }
  init() {
    if (this._window == null) {
      this._window = this._model?.controller.view.getCategoryContainer(AvatarEditorFigureCategory.GENERIC);
      if (this._window != null) {
        this._window.visible = false;
        this._window.procedure = this.windowEventProc;
      }
    }
    this.updateGridView(AvatarFigurePartType.HEAD);
    this._isInitialized = true;
    this.updateGenderTab();
  }
  getWindowContainer() {
    let windowContainer = super.getWindowContainer();
    this.updateGenderTab();
    return windowContainer;
  }
  switchCategory(categoryId) {
    this.updateGenderTab();
    this.updateGridView(categoryId === "" ? this._currentCategoryId : categoryId);
  }
  updateGenderTab() {
    switch (this._model?.controller.gender) {
      case FigureData.MALE:
        this.activateTab(BodyView.TAB_BOY);
        this.inactivateTab(BodyView.TAB_GIRL);
        break;
      case FigureData.FEMALE:
        this.activateTab(BodyView.TAB_GIRL);
        this.inactivateTab(BodyView.TAB_BOY);
        break;
    }
  }
  windowEventProc = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case BodyView.TAB_BOY:
          if (this._model?.controller) {
            this._model.controller.gender = FigureData.MALE;
          }
          event.stopPropagation?.();
          break;
        case BodyView.TAB_GIRL:
          if (this._model?.controller) {
            this._model.controller.gender = FigureData.FEMALE;
          }
          event.stopPropagation?.();
          break;
      }
    else if (event.type === WindowMouseEvent.OVER) {
      if (target.name === BodyView.TAB_BOY || target.name === BodyView.TAB_GIRL) {
        this.activateTab(target.name);
      }
    } else {
      if (
        event.type === WindowMouseEvent.OUT &&
        (target.name === BodyView.TAB_BOY || target.name === BodyView.TAB_GIRL)
      ) {
        this.updateGenderTab();
      }
    }
  }, "windowEventProc");
};
