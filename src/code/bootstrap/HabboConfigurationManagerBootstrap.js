var configurationManagerLibraryHandles = Object.freeze([configurationComLibraryHandle]);
var HabboConfigurationManagerBootstrap = class extends HabboConfigurationManager {
  static {
    __name(this, "HabboConfigurationManagerBootstrap");
  }
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
};
