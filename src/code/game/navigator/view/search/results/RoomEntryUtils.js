var RoomEntryUtils = class {
  static {
    __name(this, "RoomEntryUtils");
  }
  static getDoorModeIconAsset(e) {
    switch (e) {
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
  static getModulatedBackgroundColor(e, t) {
    if (e === -1) return t;
    let r = ((16711680 & t) >> 16) / 255;
    let a = ((65280 & t) >> 8) / 255;
    let s = (255 & t) / 255;
    let o = ((16711680 & e) >> 16) / 255;
    let d = ((65280 & e) >> 8) / 255;
    let c = (255 & e) / 255;
    let f = r * Math.min(1, o * 1.5);
    let l = a * Math.min(1, d * 1.5);
    let b = s * Math.min(1, c * 1.5);
    return (((f * 255) << 16) + ((l * 255) << 8) + b * 255 + 4278190080) >>> 0;
  }
  static getFavoriteIcon(e) {
    return `newnavigator_icon_fav_${e ? "yes" : "no"}`;
  }
};
