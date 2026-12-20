var HeadModel = class extends CategoryBaseModel {
  static {
    __name(this, "HeadModel");
  }
  constructor(avatarEditor) {
    super(avatarEditor);
  }
  init() {
    super.init();
    this.initCategory(AvatarFigurePartType.HAIR);
    this.initCategory(AvatarFigurePartType.HEAD_ACCESSORY);
    this.initCategory(AvatarFigurePartType.HEAD_ACCESSORY_EXTRA);
    this.initCategory(AvatarFigurePartType.EYE_ACCESSORY);
    this.initCategory(AvatarFigurePartType.FACE_ACCESSORY);
    this._isInitialized = true;
    if (this._view == null) {
      this._view = new HeadView(this);
      this._view.init();
    }
  }
};
