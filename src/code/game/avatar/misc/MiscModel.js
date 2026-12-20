var MiscModel = class extends CategoryBaseModel {
  static {
    __name(this, "MiscModel");
  }
  constructor(avatarEditor) {
    super(avatarEditor);
  }
  init() {
    super.init();
    this.initCategory(AvatarFigurePartType.PET);
    this.initCategory(AvatarFigurePartType.MISC);
    this.ensureEmptyCategory(AvatarFigurePartType.PET);
    this.ensureEmptyCategory(AvatarFigurePartType.MISC);
    this._isInitialized = true;
    if (this._view == null) {
      this._view = new MiscView(this);
      this._view.init();
    }
  }
  ensureEmptyCategory(categoryId) {
    if (this._categories != null && this._categories.getValue(categoryId) == null) {
      this._categories.add(categoryId, new CategoryData([], []));
    }
  }
};
