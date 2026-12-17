var defaultClientCapabilities = [
  "avatar_collectibles",
  "paid_name_change",
  "pet_inventory_locations",
  "private_marketplace_offers",
  "room_dimmer_lights",
];
var ClientHelloMessageComposer = class extends IPreEncryptionMessage {
  static {
    __name(this, "ClientHelloMessageComposer");
  }
  _clientTypeName = "FLASH34";
  dispose() {}
  getMessageArray() {
    let e = "134_classic-js-ed9b3b419657";
    let r = Reflect.get(globalThis, "__HABBO_AIR_HOST_MODE__");
    let t = ClientPlatformEnum.HTML;
    if (r === "electron") {
      let i = this.getPlatformString();
      t = ClientPlatformEnum.UNKNOWN;
      if (i.includes("windows") || i.includes("win32")) {
        t = ClientPlatformEnum.WIN;
      } else {
        if (i.includes("mac")) {
          t = ClientPlatformEnum.MACOS;
        } else {
          if (i.includes("linux")) {
            t = ClientPlatformEnum.LINUX;
          }
        }
      }
    }
    // patch 065-protocol-file
    let o = globalThis.__ocProtocol?.hello ?? {};
    let d = Array.isArray(o.capabilities)
      ? o.capabilities.filter((c) => typeof c == "string" && c.length > 0)
      : defaultClientCapabilities;
    return [
      typeof o.release == "string" ? o.release : e,
      typeof o.type == "string" ? o.type : this._clientTypeName,
      t,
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
