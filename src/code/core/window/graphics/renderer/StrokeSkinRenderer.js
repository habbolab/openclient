var StrokeSkinRenderer = class StrokeSkinRenderer extends SkinRenderer {
  static {
    __name(this, "StrokeSkinRenderer");
  }
  static SIDE_MASK_ALL =
    StrokeController.SIDE_TOP | StrokeController.SIDE_RIGHT | StrokeController.SIDE_BOTTOM | StrokeController.SIDE_LEFT;
  draw(windowModel, bitmapData, rect, state, unused) {
    if (
      !(windowModel instanceof StrokeController) ||
      rect.width <= 0 ||
      rect.height <= 0 ||
      (bitmapData.fillRect(rect, 0), windowModel.strokeThickness <= 0)
    )
      return;
    let thickness = Math.trunc(Math.max(1, Math.round(windowModel.strokeThickness)));
    let sideMask = windowModel.sideMask;
    if (sideMask === StrokeSkinRenderer.SIDE_MASK_ALL && windowModel.radius > 0) {
      ShapeSkinRenderer.drawRoundRectStroke(
        bitmapData,
        rect.x,
        rect.y,
        rect.width,
        rect.height,
        windowModel.radius,
        thickness,
        windowModel.color,
      );
      return;
    }
    ShapeSkinRenderer.drawRectStrokeSides(
      bitmapData,
      rect.x,
      rect.y,
      rect.width,
      rect.height,
      thickness,
      windowModel.color,
      (sideMask & StrokeController.SIDE_TOP) !== 0,
      (sideMask & StrokeController.SIDE_RIGHT) !== 0,
      (sideMask & StrokeController.SIDE_BOTTOM) !== 0,
      (sideMask & StrokeController.SIDE_LEFT) !== 0,
    );
  }
  isStateDrawable(state) {
    return true;
  }
};
