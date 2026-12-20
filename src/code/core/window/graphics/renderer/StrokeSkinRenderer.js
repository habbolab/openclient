var StrokeSkinRenderer = class StrokeSkinRenderer extends SkinRenderer {
  static {
    __name(this, "StrokeSkinRenderer");
  }
  static SIDE_MASK_ALL =
    StrokeController.SIDE_TOP | StrokeController.SIDE_RIGHT | StrokeController.SIDE_BOTTOM | StrokeController.SIDE_LEFT;
  draw(windowModel, bitmapData, r, a, s) {
    if (
      !(windowModel instanceof StrokeController) ||
      r.width <= 0 ||
      r.height <= 0 ||
      (bitmapData.fillRect(r, 0), windowModel.strokeThickness <= 0)
    )
      return;
    let o = Math.trunc(Math.max(1, Math.round(windowModel.strokeThickness)));
    let sideMask = windowModel.sideMask;
    if (sideMask === StrokeSkinRenderer.SIDE_MASK_ALL && windowModel.radius > 0) {
      ShapeSkinRenderer.drawRoundRectStroke(
        bitmapData,
        r.x,
        r.y,
        r.width,
        r.height,
        windowModel.radius,
        o,
        windowModel.color,
      );
      return;
    }
    ShapeSkinRenderer.drawRectStrokeSides(
      bitmapData,
      r.x,
      r.y,
      r.width,
      r.height,
      o,
      windowModel.color,
      (sideMask & StrokeController.SIDE_TOP) !== 0,
      (sideMask & StrokeController.SIDE_RIGHT) !== 0,
      (sideMask & StrokeController.SIDE_BOTTOM) !== 0,
      (sideMask & StrokeController.SIDE_LEFT) !== 0,
    );
  }
  isStateDrawable(e) {
    return true;
  }
};
