var localizationManagerLibraryHandles = Object.freeze([localizationComLibraryHandle]);
var HabboLocalizationManagerBootstrap = class extends HabboLocalizationManager {
  static {
    __name(this, "HabboLocalizationManagerBootstrap");
  }
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
};
