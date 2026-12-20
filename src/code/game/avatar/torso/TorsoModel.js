var TorsoModel = class extends CategoryBaseModel {
  static {
    __name(this, "TorsoModel");
  }
  constructor(avatarEditor) {
    super(avatarEditor);
  }
  init() {
    super.init();
    this.initCategory(AvatarFigurePartType.COAT_CHEST);
    this.initCategory(AvatarFigurePartType.CHEST);
    this.initCategory(AvatarFigurePartType.CHEST_ACCESSORY);
    this.initCategory(AvatarFigurePartType.CHEST_PRINT);
    this._isInitialized = true;
    if (this._view == null) {
      this._view = new TorsoView(this);
      this._view.init();
    }
  }
};
