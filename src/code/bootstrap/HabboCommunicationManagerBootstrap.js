var HabboCommunicationManagerBootstrap = class extends HabboCommunicationManager {
  static {
    __name(this, "HabboCommunicationManagerBootstrap");
  }
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    // patch 058-extensions
    ocExtensions.started(this);
    // end patch 058-extensions
  }
};
