var Player = class Player {
  static {
    __name(this, "Player");
  }
  static _playerInfo = Player.detectPlayerInfo();
  static get majorVersion() {
    return Player._playerInfo.majorVersion;
  }
  static get majorRevision() {
    return Player._playerInfo.majorRevision;
  }
  static get operatingSystem() {
    return Player._playerInfo.operatingSystem;
  }
  static detectPlayerInfo() {
    let e = "Unknown";
    if (typeof navigator < "u") {
      e = navigator.platform || navigator.userAgent || e;
    } else {
      if (typeof process < "u") {
        e = process.platform;
      }
    }
    return { majorVersion: 10, majorRevision: 1, operatingSystem: e };
  }
};
