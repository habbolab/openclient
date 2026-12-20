var SkinParserUtil = class SkinParserUtil {
  static {
    __name(this, "SkinParserUtil");
  }
  static RENDERER_TYPE_SKIN = "skin";
  static RENDERER_TYPE_BITMAP = "bitmap";
  static RENDERER_TYPE_FILL = "fill";
  static RENDERER_TYPE_GRADIENT = "gradient";
  static RENDERER_TYPE_TEXT = "text";
  static RENDERER_TYPE_LABEL = "label";
  static RENDERER_TYPE_SHAPE = "shape";
  static RENDERER_TYPE_BITMAP_FILL = "bitmap_fill";
  static RENDERER_TYPE_STROKE = "stroke";
  static RENDERER_TYPE_UNKNOWN = "unknown";
  static RENDERER_TYPE_NULL = "null";
  static parse(xml, assetLibraryCollection, skinContainer) {
    let typeCodesByName = {};
    let typeNamesByCode = {};
    TypeCodeTable.fillTables(typeCodesByName, typeNamesByCode);
    let map = new Map();
    let stateNamesByCode = new Map();
    StateCodeTable.fillTables(map, stateNamesByCode);
    let rendererClasses = {
      [SkinParserUtil.RENDERER_TYPE_SKIN]: BitmapSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_BITMAP]: BitmapDataRenderer,
      [SkinParserUtil.RENDERER_TYPE_FILL]: FillSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_GRADIENT]: GradientSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_TEXT]: TextSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_LABEL]: LabelRenderer,
      [SkinParserUtil.RENDERER_TYPE_SHAPE]: ShapeSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_BITMAP_FILL]: BitmapFillSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_STROKE]: StrokeSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_UNKNOWN]: SkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_NULL]: NullSkinRenderer,
    };
    if (xml == null) return;
    let windowNodes = xml.child("window").toArray();
    for (let windowNode of windowNodes) {
      if (typeof windowNode == "string") continue;
      let windowXml = windowNode;
      let windowType = String(windowXml.attribute("type"));
      let intent = String(windowXml.attribute("intent"));
      let style = Number.parseInt(String(windowXml.attribute("style")), 10) || 0;
      let assetName = String(windowXml.attribute("asset"));
      let layout = String(windowXml.attribute("layout"));
      let windowLayoutName = String(windowXml.attribute("window_layout"));
      let rendererName = String(windowXml.attribute("renderer"));
      let statesXml = windowXml.child("states");
      let RendererClass = rendererClasses[rendererName];
      let skinRenderer = null;
      if (RendererClass != null) {
        skinRenderer = new RendererClass(layout);
        let skinAsset = assetLibraryCollection.getAssetByName(assetName);
        if (skinAsset != null) {
          skinRenderer.parse(skinAsset, statesXml, assetLibraryCollection);
        }
      }
      let defaultAttStruct = new DefaultAttStruct();
      defaultAttStruct.threshold =
        windowXml.attribute("treshold").length() > 0 ? Number(windowXml.attribute("treshold")) : 10;
      defaultAttStruct.background =
        windowXml.attribute("background").length() > 0 ? String(windowXml.attribute("background")) === "true" : false;
      defaultAttStruct.blend = windowXml.attribute("blend").length() > 0 ? Number(windowXml.attribute("blend")) : 1;
      defaultAttStruct.color =
        windowXml.attribute("color").length() > 0 ? Number(windowXml.attribute("color")) : 16777215;
      defaultAttStruct.width_min =
        windowXml.attribute("width_min").length() > 0
          ? Number(windowXml.attribute("width_min"))
          : Number.MIN_SAFE_INTEGER;
      defaultAttStruct.width_max =
        windowXml.attribute("width_max").length() > 0
          ? Number(windowXml.attribute("width_max"))
          : Number.MAX_SAFE_INTEGER;
      defaultAttStruct.height_min =
        windowXml.attribute("height_min").length() > 0
          ? Number(windowXml.attribute("height_min"))
          : Number.MIN_SAFE_INTEGER;
      defaultAttStruct.height_max =
        windowXml.attribute("height_max").length() > 0
          ? Number(windowXml.attribute("height_max"))
          : Number.MAX_SAFE_INTEGER;
      let windowLayoutBitmap = null;
      if (windowLayoutName.length > 0) {
        let layoutAsset = assetLibraryCollection.getAssetByName(windowLayoutName);
        if (layoutAsset != null) {
          windowLayoutBitmap = layoutAsset.content;
        }
      }
      skinContainer.addSkinRenderer(
        typeCodesByName[windowType],
        style,
        intent,
        skinRenderer,
        windowLayoutBitmap,
        defaultAttStruct,
      );
    }
  }
};
