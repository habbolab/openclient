var HabboCommunicationManagerBootstrap = class extends HabboCommunicationManager {
  static {
    __name(this, "HabboCommunicationManagerBootstrap");
  }
  constructor(e, r = 0, assetLibraryCollection = null) {
    super(e, r, assetLibraryCollection);
    // patch 058-extensions
    ocExtensions.started(this);
    // end patch 058-extensions
  }
};
