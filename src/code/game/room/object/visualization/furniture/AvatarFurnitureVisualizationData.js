var AvatarFurnitureVisualizationData = class extends FurnitureVisualizationData {
  static {
    __name(this, "AvatarFurnitureVisualizationData");
  }
  _avatarRenderData = new AvatarVisualizationData();
  set avatarRenderer(e) {
    this._avatarRenderData.avatarRenderer = e;
  }
  dispose() {
    super.dispose();
    this._avatarRenderData.dispose();
  }
  getAvatar(e, t, r = null, a = null, s = null) {
    return this._avatarRenderData.getAvatar(e, t, r, a, s);
  }
};
