var roomManagerBundles = Object.freeze([roomContentAssetLibrary, roomObjectVisualizationLib]);
var RoomManagerBootstrap = class extends RoomManager {
  static {
    __name(this, "RoomManagerBootstrap");
  }
  constructor(context, flags = 0) {
    super(context, flags);
  }
};
