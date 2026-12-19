var windowFontFaceEntries = [
  { assetName: "ubuntu_regular", family: "Ubuntu", weight: "400", style: "normal" },
  { assetName: "ubuntu_bold", family: "Ubuntu", weight: "700", style: "normal" },
  { assetName: "ubuntu_italic", family: "Ubuntu", weight: "400", style: "italic" },
  { assetName: "ubuntu_bold_italic", family: "Ubuntu", weight: "700", style: "italic" },
  { assetName: "ubuntu_condensed", family: "UbuntuCondensed", weight: "400", style: "normal" },
  { assetName: "ubuntuThick_bold", family: "UbuntuThick", weight: "700", style: "normal" },
  { assetName: "ubuntuMedium", family: "UbuntuMedium", weight: "700", style: "normal" },
  { assetName: "volter", family: "Volter", weight: "400", style: "normal" },
  { assetName: "volterb", family: "Volter Bold", weight: "400", style: "normal" },
  { assetName: "volterb", family: "Volter", weight: "700", style: "normal" },
];
var windowFontsLoadPromise = null;
var loadedFontFacesByKey = new Map();
// patch 056-neutral-bundle-names
var windowManagerComLibraryUrl = new URL("./bundles/window-manager-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var windowManagerComLibraryHandle = createAssetLibraryHandle("HabboWindowManagerCom", windowManagerComLibraryUrl);
function loadWindowManagerComLibrary() {
  return windowManagerComLibraryHandle.load();
}
__name(loadWindowManagerComLibrary, "loadWindowManagerComLibrary");
