var FillSkinRenderer = class extends SkinRenderer {
  static {
    __name(this, "FillSkinRenderer");
  }
  constructor(e) {
    super(e);
  }
  draw(e, t, r, a, s) {
    t.fillRect(r, e.color);
  }
};
