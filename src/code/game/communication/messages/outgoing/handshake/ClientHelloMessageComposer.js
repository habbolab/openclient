var defaultClientCapabilities = [
  "avatar_collectibles",
  "paid_name_change",
  "pet_inventory_locations",
  "private_marketplace_offers",
  "room_dimmer_lights",
  "trax_playlist_machine_id",
];
var ClientHelloMessageComposer = class extends IPreEncryptionMessage {
  static {
    __name(this, "ClientHelloMessageComposer");
  }
  _clientTypeName = "FLASH34";
  dispose() {}
  getMessageArray() {
    let e = "145_classic-js-2b526329cb8c";
    let t = Reflect.get(globalThis, "__HABBO_AIR_HOST_MODE__");
    let r = ClientPlatformEnum.HTML;
    if (t === "electron") {
      let platformString = this.getPlatformString();
      r = ClientPlatformEnum.UNKNOWN;
      if (platformString.includes("windows") || platformString.includes("win32")) {
        r = ClientPlatformEnum.WIN;
      } else {
        if (platformString.includes("mac")) {
          r = ClientPlatformEnum.MACOS;
        } else {
          if (platformString.includes("linux")) {
            r = ClientPlatformEnum.LINUX;
          }
        }
      }
    }
    // patch 065-protocol-file
    let hello = globalThis.__ocProtocol?.hello ?? {};
    let d = Array.isArray(hello.capabilities)
      ? hello.capabilities.filter((c) => typeof c == "string" && c.length > 0)
      : defaultClientCapabilities;
    return [
      typeof hello.release == "string" ? hello.release : e,
      typeof hello.type == "string" ? hello.type : this._clientTypeName,
      r,
      ClientDeviceCategoryEnum.DESKTOP,
      ...(d.length ? [d.length, ...d] : []),
    ];
    // end patch 065-protocol-file
  }
  getPlatformString() {
    return typeof navigator < "u"
      ? `${navigator.platform ?? ""} ${navigator.userAgent ?? ""}`.toLowerCase()
      : (globalThis.process?.platform ?? "").toLowerCase();
  }
};
