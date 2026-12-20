var ShapeSkinRenderer = class ShapeSkinRenderer extends SkinRenderer {
  static {
    __name(this, "ShapeSkinRenderer");
  }
  static SHAPE = new Shape();
  static alphaFromColor(color) {
    let alpha = (color >>> 24) & 255;
    return alpha === 0 ? 1 : alpha / 255;
  }
  static cornerRadius(radius, width, height) {
    return Number.isNaN(radius) ||
      Number.isNaN(width) ||
      Number.isNaN(height) ||
      radius <= 0 ||
      width <= 0 ||
      height <= 0
      ? 0
      : Math.trunc(Math.min(Math.round(radius), Math.floor(width / 2), Math.floor(height / 2)));
  }
  static snap(value) {
    return Number.isNaN(value) ? 0 : Math.trunc(Math.round(value));
  }
  static snappedThickness(thickness) {
    return Number.isNaN(thickness) || thickness <= 0 ? 0 : Math.trunc(Math.max(1, Math.round(thickness)));
  }
  static roundRectInset(y, top, bottom, radius) {
    let distance = y < top + radius ? top + radius - y - 0.5 : y >= bottom - radius ? y + 0.5 - (bottom - radius) : 0;
    return distance <= 0 ? 0 : Math.ceil(radius - Math.sqrt(radius * radius - distance * distance) - 0.5) | 0;
  }
  static argbFromColor(color) {
    let alpha = (color >>> 24) & 255;
    return (((alpha === 0 ? 255 : alpha) << 24) | (color & 16777215)) >>> 0;
  }
  static blendPixel(bitmapData, x, y, color, opacity) {
    if (opacity <= 0) return;
    opacity = Math.min(1, opacity);
    let colorAlpha = (color >>> 24) & 255;
    let sourceAlpha = ((colorAlpha === 0 ? 255 : colorAlpha) / 255) * opacity;
    if (sourceAlpha >= 1) {
      bitmapData.setPixel32(x, y, (4278190080 | (color & 16777215)) >>> 0);
      return;
    }
    let destination = bitmapData.getPixel32(x, y) >>> 0;
    let destinationAlpha = ((destination >>> 24) & 255) / 255;
    let resultAlpha = sourceAlpha + destinationAlpha * (1 - sourceAlpha);
    if (resultAlpha <= 0) {
      bitmapData.setPixel32(x, y, 0);
      return;
    }
    let red = Math.min(
      255,
      Math.round(
        (((color >>> 16) & 255) * sourceAlpha + ((destination >>> 16) & 255) * destinationAlpha * (1 - sourceAlpha)) /
          resultAlpha,
      ),
    );
    let green = Math.min(
      255,
      Math.round(
        (((color >>> 8) & 255) * sourceAlpha + ((destination >>> 8) & 255) * destinationAlpha * (1 - sourceAlpha)) /
          resultAlpha,
      ),
    );
    let blue = Math.min(
      255,
      Math.round(
        ((color & 255) * sourceAlpha + (destination & 255) * destinationAlpha * (1 - sourceAlpha)) / resultAlpha,
      ),
    );
    let alphaByte = Math.min(255, Math.round(resultAlpha * 255));
    bitmapData.setPixel32(x, y, ((alphaByte << 24) | (red << 16) | (green << 8) | blue) >>> 0);
  }
  static fillPixelRect(bitmapData, left, top, right, bottom, color) {
    left = Math.trunc(Math.max(0, left));
    top = Math.trunc(Math.max(0, top));
    right = Math.trunc(Math.min(bitmapData.width, right));
    bottom = Math.trunc(Math.min(bitmapData.height, bottom));
    if (right > left && bottom > top) {
      bitmapData.fillRect(new FlashRectangle(left, top, right - left, bottom - top), this.argbFromColor(color));
    }
  }
  static drawRectFill(bitmapData, x, y, width, height, color) {
    this.fillPixelRect(bitmapData, this.snap(x), this.snap(y), this.snap(x + width), this.snap(y + height), color);
  }
  static blendPixelRect(bitmapData, left, top, right, bottom, color) {
    let colorAlpha = (color >>> 24) & 255;
    if (colorAlpha === 0 || colorAlpha === 255) {
      this.fillPixelRect(bitmapData, left, top, right, bottom, color);
      return;
    }
    left = Math.max(0, left) | 0;
    top = Math.max(0, top) | 0;
    right = Math.min(bitmapData.width, right) | 0;
    bottom = Math.min(bitmapData.height, bottom) | 0;
    for (let i = top; i < bottom; i++) for (let j = left; j < right; j++) this.blendPixel(bitmapData, j, i, color, 1);
  }
  static drawRectStroke(bitmapData, x, y, width, height, thickness, color) {
    let snappedLeft = this.snap(x);
    let snappedTop = this.snap(y);
    let snappedRight = this.snap(x + width);
    let snappedBottom = this.snap(y + height);
    let strokeThickness = this.snappedThickness(thickness);
    if (strokeThickness <= 0 || snappedRight <= snappedLeft || snappedBottom <= snappedTop) return;
    let innerLeft = Math.min(snappedLeft + strokeThickness, snappedRight) | 0;
    let innerRight = Math.max(innerLeft, snappedRight - strokeThickness) | 0;
    let innerTop = Math.min(snappedTop + strokeThickness, snappedBottom) | 0;
    let innerBottom = Math.max(innerTop, snappedBottom - strokeThickness) | 0;
    this.blendPixelRect(bitmapData, snappedLeft, snappedTop, snappedRight, innerTop, color);
    this.blendPixelRect(bitmapData, snappedLeft, innerBottom, snappedRight, snappedBottom, color);
    this.blendPixelRect(bitmapData, snappedLeft, innerTop, innerLeft, innerBottom, color);
    this.blendPixelRect(bitmapData, innerRight, innerTop, snappedRight, innerBottom, color);
  }
  static drawRectStrokeSides(bitmapData, x, y, width, height, thickness, color, top, right, bottom, left) {
    let snappedLeft = this.snap(x);
    let snappedTop = this.snap(y);
    let snappedRight = this.snap(x + width);
    let snappedBottom = this.snap(y + height);
    let strokeThickness = this.snappedThickness(thickness);
    if (!(strokeThickness <= 0 || snappedRight <= snappedLeft || snappedBottom <= snappedTop)) {
      if (top) {
        this.fillPixelRect(bitmapData, snappedLeft, snappedTop, snappedRight, snappedTop + strokeThickness, color);
      }
      if (right) {
        this.fillPixelRect(bitmapData, snappedRight - strokeThickness, snappedTop, snappedRight, snappedBottom, color);
      }
      if (bottom) {
        this.fillPixelRect(
          bitmapData,
          snappedLeft,
          snappedBottom - strokeThickness,
          snappedRight,
          snappedBottom,
          color,
        );
      }
      if (left) {
        this.fillPixelRect(bitmapData, snappedLeft, snappedTop, snappedLeft + strokeThickness, snappedBottom, color);
      }
    }
  }
  static drawRoundRectFill(bitmapData, x, y, width, height, radius, color) {
    let snappedLeft = this.snap(x);
    let snappedTop = this.snap(y);
    let snappedRight = this.snap(x + width);
    let snappedBottom = this.snap(y + height);
    let cornerSize = this.cornerRadius(radius, snappedRight - snappedLeft, snappedBottom - snappedTop);
    let startY = Math.max(0, snappedTop) | 0;
    let endY = Math.min(bitmapData.height, snappedBottom) | 0;
    if (!(snappedRight <= snappedLeft || snappedBottom <= snappedTop))
      for (let i = startY, nextY; i < endY; i = nextY) {
        let inset = this.roundRectInset(i, snappedTop, snappedBottom, cornerSize);
        nextY =
          i >= snappedTop + cornerSize && i < snappedBottom - cornerSize
            ? Math.min(endY, snappedBottom - cornerSize) | 0
            : i + 1;
        this.fillPixelRect(bitmapData, snappedLeft + inset, i, snappedRight - inset, nextY, color);
      }
  }
  static drawRoundRectStroke(bitmapData, x, y, width, height, radius, thickness, color) {
    let snappedLeft = this.snap(x);
    let snappedTop = this.snap(y);
    let snappedRight = this.snap(x + width);
    let snappedBottom = this.snap(y + height);
    let strokeThickness = this.snappedThickness(thickness);
    let outerRadius = this.cornerRadius(radius, snappedRight - snappedLeft, snappedBottom - snappedTop);
    let innerLeft = snappedLeft + strokeThickness;
    let innerTop = snappedTop + strokeThickness;
    let innerRight = snappedRight - strokeThickness;
    let innerBottom = snappedBottom - strokeThickness;
    let innerRadius = this.cornerRadius(
      Math.max(0, radius - strokeThickness),
      innerRight - innerLeft,
      innerBottom - innerTop,
    );
    if (bitmapData == null || strokeThickness <= 0 || snappedRight <= snappedLeft || snappedBottom <= snappedTop)
      return;
    if (outerRadius === 0) {
      this.drawRectStroke(bitmapData, x, y, width, height, strokeThickness, color);
      return;
    }
    let startY = Math.max(0, snappedTop) | 0;
    let endY = Math.min(bitmapData.height, snappedBottom) | 0;
    let straightStart = Math.max(snappedTop + outerRadius, innerTop + innerRadius) | 0;
    let straightEnd = Math.min(snappedBottom - outerRadius, innerBottom - innerRadius) | 0;
    for (let i = startY, nextY; i < endY; i = nextY) {
      let outerInset = this.roundRectInset(i, snappedTop, snappedBottom, outerRadius);
      let rowLeft = snappedLeft + outerInset;
      let rowRight = snappedRight - outerInset;
      nextY = i >= straightStart && i < straightEnd ? Math.min(endY, straightEnd) | 0 : i + 1;
      if (innerLeft < innerRight && i >= innerTop && i < innerBottom) {
        let innerInset = this.roundRectInset(i, innerTop, innerBottom, innerRadius);
        this.blendPixelRect(bitmapData, rowLeft, i, Math.min(rowRight, innerLeft + innerInset) | 0, nextY, color);
        this.blendPixelRect(bitmapData, Math.max(rowLeft, innerRight - innerInset) | 0, i, rowRight, nextY, color);
      } else this.blendPixelRect(bitmapData, rowLeft, i, rowRight, nextY, color);
    }
  }
  static rhombusContainsPixel(x, y, left, top, right, bottom) {
    let width = right - left;
    let height = bottom - top;
    return x < left || y < top || x >= right || y >= bottom || width <= 0 || height <= 0
      ? false
      : Math.abs(x - left + 0.5 - width / 2) / (width / 2) + Math.abs(y - top + 0.5 - height / 2) / (height / 2) <= 1;
  }
  static drawRhombus(bitmapData, x, y, width, height, thickness, color) {
    let snappedLeft = this.snap(x);
    let snappedTop = this.snap(y);
    let snappedRight = this.snap(x + width);
    let snappedBottom = this.snap(y + height);
    let strokeThickness = this.snappedThickness(thickness);
    for (let i = Math.max(0, snappedTop); i < Math.min(bitmapData.height, snappedBottom); i++)
      for (let j = Math.max(0, snappedLeft); j < Math.min(bitmapData.width, snappedRight); j++) {
        let insideOuter = this.rhombusContainsPixel(j, i, snappedLeft, snappedTop, snappedRight, snappedBottom);
        let insideInner =
          strokeThickness > 0 &&
          this.rhombusContainsPixel(
            j,
            i,
            snappedLeft + strokeThickness,
            snappedTop + strokeThickness,
            snappedRight - strokeThickness,
            snappedBottom - strokeThickness,
          );
        if (insideOuter && (strokeThickness === 0 || !insideInner)) {
          this.blendPixel(bitmapData, j, i, color, 1);
        }
      }
  }
  draw(windowModel, bitmapData, rect, state, unused) {
    if (!(windowModel instanceof ShapeController) || rect.width <= 0 || rect.height <= 0) return;
    let strokeThickness = ShapeSkinRenderer.snappedThickness(windowModel.strokeThickness);
    let strokeColor =
      windowModel.strokeHsvShade !== 0
        ? HsvLayerColor.deriveColor(windowModel.color, windowModel.strokeHsvShade)
        : windowModel.strokeColor;
    let graphics = ShapeSkinRenderer.SHAPE.graphics;
    switch ((bitmapData.fillRect(rect, 0), windowModel.shape)) {
      case ShapeController.SHAPE_ROUND_RECTANGLE:
        ShapeSkinRenderer.drawRoundRectFill(
          bitmapData,
          rect.x,
          rect.y,
          rect.width,
          rect.height,
          windowModel.radius,
          windowModel.color,
        );
        if (strokeThickness > 0) {
          ShapeSkinRenderer.drawRoundRectStroke(
            bitmapData,
            rect.x,
            rect.y,
            rect.width,
            rect.height,
            windowModel.radius,
            strokeThickness,
            strokeColor,
          );
        }
        return;
      case ShapeController.SHAPE_RECTANGLE:
        ShapeSkinRenderer.drawRectFill(bitmapData, rect.x, rect.y, rect.width, rect.height, windowModel.color);
        if (strokeThickness > 0) {
          ShapeSkinRenderer.drawRectStroke(
            bitmapData,
            rect.x,
            rect.y,
            rect.width,
            rect.height,
            strokeThickness,
            strokeColor,
          );
        }
        return;
      case ShapeController.SHAPE_RHOMBUS:
        ShapeSkinRenderer.drawRhombus(bitmapData, rect.x, rect.y, rect.width, rect.height, 0, windowModel.color);
        if (strokeThickness > 0) {
          ShapeSkinRenderer.drawRhombus(
            bitmapData,
            rect.x,
            rect.y,
            rect.width,
            rect.height,
            strokeThickness,
            strokeColor,
          );
        }
        return;
    }
    graphics.clear();
    graphics.beginFill(windowModel.color & 16777215, ShapeSkinRenderer.alphaFromColor(windowModel.color));
    if (strokeThickness > 0) {
      graphics.lineStyle(strokeThickness, strokeColor & 16777215, ShapeSkinRenderer.alphaFromColor(strokeColor));
    }
    if (windowModel.shape === ShapeController.SHAPE_ELLIPSE) {
      graphics.drawEllipse(
        rect.x + strokeThickness / 2,
        rect.y + strokeThickness / 2,
        Math.max(0, rect.width - strokeThickness),
        Math.max(0, rect.height - strokeThickness),
      );
    } else {
      graphics.drawRect(rect.x, rect.y, rect.width, rect.height);
    }
    graphics.endFill();
    bitmapData.draw(ShapeSkinRenderer.SHAPE, void 0, null, null, rect);
    graphics.clear();
  }
  isStateDrawable(state) {
    return true;
  }
};
