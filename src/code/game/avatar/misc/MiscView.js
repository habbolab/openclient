var MiscView = class MiscView extends CategoryBaseView {
  static {
    __name(this, "MiscView");
  }
  static DEFAULT_CATEGORY = AvatarFigurePartType.PET;
  constructor(model) {
    super(model);
  }
  init() {
    if (this._window == null) {
      this._window = this._model?.controller.view.getCategoryContainer(AvatarEditorFigureCategory.MISC);
      if (this._window != null) {
        this._window.visible = false;
        this._window.procedure = this.windowEventProc;
      }
    }
    this._isInitialized = true;
    if (this._model != null && this._currentCategoryId === "") {
      this._model.switchCategory(MiscView.DEFAULT_CATEGORY);
    }
  }
  switchCategory(currentCategoryId) {
    if (!(this._window == null || this._window.disposed)) {
      switch (
        ((currentCategoryId = currentCategoryId === "" ? this._currentCategoryId : currentCategoryId),
        this.inactivateTab(this._currentTabName),
        currentCategoryId)
      ) {
        case AvatarFigurePartType.PET:
          this._currentTabName = "tab_pets";
          break;
        case AvatarFigurePartType.MISC:
          this._currentTabName = "tab_misc";
          break;
        default:
          throw new Error(`[MiscView] Unknown item category: "${currentCategoryId}"`);
      }
      this._currentCategoryId = currentCategoryId;
      this.activateTab(this._currentTabName);
      if (!this._isInitialized) {
        this.init();
      }
      this.updateGridView(currentCategoryId);
    }
  }
  windowEventProc = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case "tab_pets":
          this.switchCategory(AvatarFigurePartType.PET);
          break;
        case "tab_misc":
          this.switchCategory(AvatarFigurePartType.MISC);
          break;
      }
    else if (event.type === WindowMouseEvent.OVER) {
      if (["tab_pets", "tab_misc"].includes(target.name)) {
        this.activateTab(target.name);
      }
    } else {
      if (
        event.type === WindowMouseEvent.OUT &&
        ["tab_pets", "tab_misc"].includes(target.name) &&
        this._currentTabName !== target.name
      ) {
        this.inactivateTab(target.name);
      }
    }
  }, "windowEventProc");
};
