// patch 056-neutral-bundle-names
var roomObjectVisualizationLibUrl = new URL("./bundles/room-object-visualization-lib.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var roomObjectVisualizationLib = createAssetLibraryHandle(
  "HabboRoomObjectVisualizationLib",
  roomObjectVisualizationLibUrl,
);
