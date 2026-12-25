var defaultClientCapabilities = [
  "avatar_collectibles",
  "avatar_management",
  "avatar_management_state",
  "avatar_roster_capacity",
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
    let defaultRelease = "148_classic-js-d45bb3b9dc94";
    let hostMode = Reflect.get(globalThis, "__HABBO_AIR_HOST_MODE__");
    let platform = ClientPlatformEnum.HTML;
    if (hostMode === "electron") {
      let platformString = this.getPlatformString();
      platform = ClientPlatformEnum.UNKNOWN;
      if (platformString.includes("windows") || platformString.includes("win32")) {
        platform = ClientPlatformEnum.WIN;
      } else {
        if (platformString.includes("mac")) {
          platform = ClientPlatformEnum.MACOS;
        } else {
          if (platformString.includes("linux")) {
            platform = ClientPlatformEnum.LINUX;
          }
        }
      }
    }
    // patch 065-protocol-file
    let hello = globalThis.__ocProtocol?.hello ?? {};
    let capabilities = Array.isArray(hello.capabilities)
      ? hello.capabilities.filter((capability) => typeof capability == "string" && capability.length > 0)
      : defaultClientCapabilities;
    return [
      typeof hello.release == "string" ? hello.release : defaultRelease,
      typeof hello.type == "string" ? hello.type : this._clientTypeName,
      platform,
      ClientDeviceCategoryEnum.DESKTOP,
      ...(capabilities.length ? [capabilities.length, ...capabilities] : []),
    ];
    // end patch 065-protocol-file
  }
  getPlatformString() {
    return typeof navigator < "u"
      ? `${navigator.platform ?? ""} ${navigator.userAgent ?? ""}`.toLowerCase()
      : (globalThis.process?.platform ?? "").toLowerCase();
  }
};
