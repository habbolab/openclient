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
  getAvatar(e, t, r = null, unknownIHabboAvatar1 = null, s = null) {
    return this._avatarRenderData.getAvatar(e, t, r, unknownIHabboAvatar1, s);
  }
};
