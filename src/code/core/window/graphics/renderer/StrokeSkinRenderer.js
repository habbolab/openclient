var StrokeSkinRenderer = class StrokeSkinRenderer extends SkinRenderer {
  static {
    __name(this, "StrokeSkinRenderer");
  }
  static SIDE_MASK_ALL =
    StrokeController.SIDE_TOP | StrokeController.SIDE_RIGHT | StrokeController.SIDE_BOTTOM | StrokeController.SIDE_LEFT;
  draw(e, t, r, a, s) {
    if (!(e instanceof StrokeController) || r.width <= 0 || r.height <= 0 || (t.fillRect(r, 0), e.strokeThickness <= 0))
      return;
    let o = Math.trunc(Math.max(1, Math.round(e.strokeThickness)));
    let d = e.sideMask;
    if (d === StrokeSkinRenderer.SIDE_MASK_ALL && e.radius > 0) {
      ShapeSkinRenderer.drawRoundRectStroke(t, r.x, r.y, r.width, r.height, e.radius, o, e.color);
      return;
    }
    ShapeSkinRenderer.drawRectStrokeSides(
      t,
      r.x,
      r.y,
      r.width,
      r.height,
      o,
      e.color,
      (d & StrokeController.SIDE_TOP) !== 0,
      (d & StrokeController.SIDE_RIGHT) !== 0,
      (d & StrokeController.SIDE_BOTTOM) !== 0,
      (d & StrokeController.SIDE_LEFT) !== 0,
    );
  }
  isStateDrawable(e) {
    return true;
  }
};
