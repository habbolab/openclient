var HabboFaceFocuser = class HabboFaceFocuser {
  static {
    __name(this, "HabboFaceFocuser");
  }
  static FACE_CROP_X = [-100, -100, 21, 21, -100, -100, -100, -100, -100];
  static FACE_CROP_Y = [-100, -100, 28, 30, -100, -100, -100, -100, -100];
  static ICON_HEIGHT_NORMAL = 50;
  static ICON_WIDTH_NORMAL = 50;
  static focusUserFace(avatarImage, setType, direction, scale, width = -1, height = -1) {
    let iconWidth = HabboFaceFocuser.ICON_WIDTH_NORMAL * scale;
    let iconHeight = HabboFaceFocuser.ICON_HEIGHT_NORMAL * scale;
    if (width === -1) {
      width = iconWidth;
    }
    if (height === -1) {
      height = iconHeight;
    }
    let avatar = avatarImage;
    avatar.setDirection(setType, direction);
    let image = avatar.getImage(setType, true, scale);
    let bitmapData = new BitmapData(width, height, true, 0);
    if (image == null) return bitmapData;
    let offsetY = (height - iconHeight) / 2;
    let flashRectangle = new FlashRectangle(
      (HabboFaceFocuser.FACE_CROP_X[direction] ?? 0) * scale,
      (HabboFaceFocuser.FACE_CROP_Y[direction] ?? 0) * scale,
      iconWidth,
      iconHeight,
    );
    bitmapData.copyPixels(image, flashRectangle, new FlashPoint(0, offsetY));
    return bitmapData;
  }
  static cutCircleFromBitmap(bitmapData, radius) {
    let width = bitmapData.width;
    let height = bitmapData.height;
    let bitmapData2 = new BitmapData(width, height, true, 0);
    let centerX = width / 2;
    let centerY = height / 2;
    let radiusSquared = radius * radius;
    for (let i = 0; i < height; i++)
      for (let j = 0; j < width; j++) {
        let deltaX = j - centerX;
        let deltaY = i - centerY;
        if (deltaX * deltaX + deltaY * deltaY <= radiusSquared) {
          bitmapData2.setPixel32(j, i, bitmapData.getPixel32(j, i));
        }
      }
    return bitmapData2;
  }
};
