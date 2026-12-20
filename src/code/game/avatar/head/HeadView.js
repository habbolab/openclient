var HeadView = class extends CategoryBaseView {
  static {
    __name(this, "HeadView");
  }
  constructor(e) {
    super(e);
  }
  init() {
    if (this._window == null) {
      this._window = this._model?.controller.view.getCategoryContainer(AvatarEditorFigureCategory.HEAD);
      if (this._window != null) {
        this._window.visible = false;
        this._window.procedure = this.windowEventProc;
      }
    }
    this._isInitialized = true;
    if (this._model != null && this._currentCategoryId === "") {
      this._model.switchCategory(AvatarFigurePartType.HAIR);
    }
  }
  switchCategory(currentCategoryId) {
    if (!(this._window == null || this._window.disposed)) {
      switch (
        (this.inactivateTab(this._currentTabName),
        (currentCategoryId = currentCategoryId === "" ? this._currentCategoryId : currentCategoryId),
        currentCategoryId)
      ) {
        case AvatarFigurePartType.HAIR:
          this._currentTabName = "tab_hair";
          break;
        case AvatarFigurePartType.HEAD_ACCESSORY:
          this._currentTabName = "tab_hat";
          break;
        case AvatarFigurePartType.HEAD_ACCESSORY_EXTRA:
          this._currentTabName = "tab_accessories";
          break;
        case AvatarFigurePartType.EYE_ACCESSORY:
          this._currentTabName = "tab_eyewear";
          break;
        case AvatarFigurePartType.FACE_ACCESSORY:
          this._currentTabName = "tab_masks";
          break;
        default:
          throw new Error(`[HeadView] Unknown item category: "${currentCategoryId}"`);
      }
      this._currentCategoryId = currentCategoryId;
      this.activateTab(this._currentTabName);
      if (!this._isInitialized) {
        this.init();
      }
      this.updateGridView(currentCategoryId);
    }
  }
  windowEventProc = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "tab_hair":
          this.switchCategory(AvatarFigurePartType.HAIR);
          break;
        case "tab_hat":
          this.switchCategory(AvatarFigurePartType.HEAD_ACCESSORY);
          break;
        case "tab_accessories":
          this.switchCategory(AvatarFigurePartType.HEAD_ACCESSORY_EXTRA);
          break;
        case "tab_eyewear":
          this.switchCategory(AvatarFigurePartType.EYE_ACCESSORY);
          break;
        case "tab_masks":
          this.switchCategory(AvatarFigurePartType.FACE_ACCESSORY);
          break;
      }
    else if (e.type === WindowMouseEvent.OVER) {
      if (["tab_hair", "tab_hat", "tab_accessories", "tab_eyewear", "tab_masks"].includes(t.name)) {
        this.activateTab(t.name);
      }
    } else {
      if (
        e.type === WindowMouseEvent.OUT &&
        ["tab_hair", "tab_hat", "tab_accessories", "tab_eyewear", "tab_masks"].includes(t.name) &&
        this._currentTabName !== t.name
      ) {
        this.inactivateTab(t.name);
      }
    }
  }, "windowEventProc");
};
