var AvatarFurnitureVisualizationData = class extends FurnitureVisualizationData {
  static {
    __name(this, "AvatarFurnitureVisualizationData");
  }
  _avatarRenderData = new AvatarVisualizationData();
  set avatarRenderer(avatarRenderManager) {
    this._avatarRenderData.avatarRenderer = avatarRenderManager;
  }
  dispose() {
    super.dispose();
    this._avatarRenderData.dispose();
  }
  getAvatar(figure, scale, gender = null, unknownIHabboAvatar1 = null, effectListener = null) {
    return this._avatarRenderData.getAvatar(figure, scale, gender, unknownIHabboAvatar1, effectListener);
  }
};
