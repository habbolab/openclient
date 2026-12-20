var RoomEntryUtils = class {
  static {
    __name(this, "RoomEntryUtils");
  }
  static getDoorModeIconAsset(doorMode) {
    switch (doorMode) {
      case RoomSettingsData.DOORMODE_CLOSED:
        return "newnavigator_doormode_doorbell_small";
      case RoomSettingsData.DOORMODE_PASSWORD:
        return "newnavigator_doormode_password_small";
      case RoomSettingsData.DOORMODE_INVISIBLE:
        return "newnavigator_doormode_invisible_small";
      case RoomSettingsData.DOORMODE_FRIENDS_ONLY:
        return "newnavigator_doormode_friends_small";
    }
    return "";
  }
  static getModulatedBackgroundColor(modulationColor, baseColor) {
    if (modulationColor === -1) return baseColor;
    let baseRed = ((16711680 & baseColor) >> 16) / 255;
    let baseGreen = ((65280 & baseColor) >> 8) / 255;
    let baseBlue = (255 & baseColor) / 255;
    let modulationRed = ((16711680 & modulationColor) >> 16) / 255;
    let modulationGreen = ((65280 & modulationColor) >> 8) / 255;
    let modulationBlue = (255 & modulationColor) / 255;
    let red = baseRed * Math.min(1, modulationRed * 1.5);
    let green = baseGreen * Math.min(1, modulationGreen * 1.5);
    let blue = baseBlue * Math.min(1, modulationBlue * 1.5);
    return (((red * 255) << 16) + ((green * 255) << 8) + blue * 255 + 4278190080) >>> 0;
  }
  static getFavoriteIcon(isFavorite) {
    return `newnavigator_icon_fav_${isFavorite ? "yes" : "no"}`;
  }
};
