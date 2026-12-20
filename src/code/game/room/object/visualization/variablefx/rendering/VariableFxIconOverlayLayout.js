var VariableFxIconOverlayLayout = class VariableFxIconOverlayLayout {
  static {
    __name(this, "VariableFxIconOverlayLayout");
  }
  contentX = 0;
  contentY = 0;
  frameWidth = 0;
  frameHeight = 0;
  hasIcon = false;
  iconPlacements = [];
  iconX = 0;
  iconY = 0;
  static resolve(options) {
    let variableFxIconOverlayLayout = new VariableFxIconOverlayLayout();
    let contentWidth = Math.max(0, options.contentWidth | 0);
    let contentHeight = Math.max(0, options.contentHeight | 0);
    let iconWidth = Math.max(0, options.iconWidth | 0);
    let iconHeight = Math.max(0, options.iconHeight | 0);
    let overlapPx = options.overlapPx | 0;
    let contentYOffsetPx = options.contentYOffsetPx == null ? 0 : options.contentYOffsetPx | 0;
    let iconOffsetX = options.iconOffsetX == null ? 0 : options.iconOffsetX | 0;
    let iconOffsetY = options.iconOffsetY == null ? 0 : options.iconOffsetY | 0;
    let alignment = options.alignment == null ? VariableFxIconAlignment.LEFT : String(options.alignment);
    variableFxIconOverlayLayout.hasIcon = iconWidth > 0 && iconHeight > 0;
    if (!variableFxIconOverlayLayout.hasIcon) {
      variableFxIconOverlayLayout.frameHeight = contentHeight;
      variableFxIconOverlayLayout.frameWidth = contentWidth;
      return variableFxIconOverlayLayout;
    }
    let visibleIconWidth = Math.max(0, iconWidth - overlapPx);
    let initialContentX = alignment === VariableFxIconAlignment.RIGHT ? 0 : visibleIconWidth;
    let frameInnerHeight = Math.max(contentHeight, iconHeight);
    let initialContentY = Math.max(0, Math.trunc((frameInnerHeight - contentHeight) / 2) + contentYOffsetPx);
    let iconTop = Math.trunc((frameInnerHeight - iconHeight) / 2) + iconOffsetY;
    let defaultPlacements = this.resolveDefaultIconPlacements(
      alignment,
      initialContentX,
      contentWidth,
      iconOffsetX,
      iconTop,
      overlapPx,
    );
    let shiftX = Math.max(0, -Math.min(initialContentX, this.minPlacementX(defaultPlacements)));
    let shiftY = Math.max(0, -Math.min(initialContentY, this.minPlacementY(defaultPlacements)));
    variableFxIconOverlayLayout.contentX = initialContentX + shiftX;
    variableFxIconOverlayLayout.contentY = initialContentY + shiftY;
    for (let defaultPlacement of defaultPlacements)
      variableFxIconOverlayLayout.iconPlacements.push(
        new VariableFxIconOverlayPlacement(defaultPlacement.x + shiftX, defaultPlacement.y + shiftY),
      );
    let firstPlacement = variableFxIconOverlayLayout.iconPlacements[0];
    variableFxIconOverlayLayout.iconX = firstPlacement.x;
    variableFxIconOverlayLayout.iconY = firstPlacement.y;
    variableFxIconOverlayLayout.frameHeight = Math.max(
      variableFxIconOverlayLayout.contentY + contentHeight,
      this.maxPlacementBottom(variableFxIconOverlayLayout.iconPlacements, iconHeight),
    );
    variableFxIconOverlayLayout.frameWidth = Math.max(
      variableFxIconOverlayLayout.contentX + contentWidth,
      this.maxPlacementRight(variableFxIconOverlayLayout.iconPlacements, iconWidth),
    );
    return variableFxIconOverlayLayout;
  }
  static resolveDefaultIconPlacements(alignment, contentX, contentWidth, iconOffsetX, iconY, overlapPx) {
    let variableFxIconOverlayPlacement = new VariableFxIconOverlayPlacement(iconOffsetX, iconY);
    let variableFxIconOverlayPlacement2 = new VariableFxIconOverlayPlacement(
      contentX + contentWidth - overlapPx - iconOffsetX,
      iconY,
    );
    switch (alignment) {
      case VariableFxIconAlignment.RIGHT:
        return [variableFxIconOverlayPlacement2];
      case VariableFxIconAlignment.DOUBLE:
        return [variableFxIconOverlayPlacement, variableFxIconOverlayPlacement2];
      default:
        return [variableFxIconOverlayPlacement];
    }
  }
  static minPlacementX(placements) {
    let minX = 2147483647;
    for (let placement of placements) minX = Math.min(minX, placement.x);
    return minX === 2147483647 ? 0 : minX;
  }
  static minPlacementY(placements) {
    let minY = 2147483647;
    for (let placement of placements) minY = Math.min(minY, placement.y);
    return minY === 2147483647 ? 0 : minY;
  }
  static maxPlacementBottom(placements, iconHeight) {
    let bottom = 0;
    for (let placement of placements) bottom = Math.max(bottom, placement.y + iconHeight);
    return bottom;
  }
  static maxPlacementRight(placements, iconWidth) {
    let right = 0;
    for (let placement of placements) right = Math.max(right, placement.x + iconWidth);
    return right;
  }
};
