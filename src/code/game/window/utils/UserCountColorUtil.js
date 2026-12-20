var UserCountColorUtil = class {
  static {
    __name(this, "UserCountColorUtil");
  }
  static getUserCountColor(userCount, maxUserCount) {
    let percentage = 100 * (Number(userCount) / Number(maxUserCount));
    return percentage >= 92
      ? 4290917164
      : percentage >= 80 || percentage >= 50
        ? 4294947099
        : userCount > 0
          ? 4284723554
          : 4291545793;
  }
};
