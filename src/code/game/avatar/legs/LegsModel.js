var LegsModel = class extends CategoryBaseModel {
  static {
    __name(this, "LegsModel");
  }
  constructor(avatarEditor) {
    super(avatarEditor);
  }
  init() {
    super.init();
    this.initCategory(AvatarFigurePartType.LEGS);
    this.initCategory(AvatarFigurePartType.SHOES);
    this.initCategory(AvatarFigurePartType.WAIST_ACCESSORY);
    this._isInitialized = true;
    if (this._view == null) {
      this._view = new LegsView(this);
      this._view.init();
    }
  }
};
