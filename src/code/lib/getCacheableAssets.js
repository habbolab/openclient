function getCacheableAssets(urls, spritesheet, isLinkedSheet) {
  let assets = {};
  urls.forEach((url) => {
    assets[url] = spritesheet;
  });
  Object.keys(spritesheet.textures).forEach((textureName) => {
    assets[`${spritesheet.cachePrefix}${textureName}`] = spritesheet.textures[textureName];
  });
  if (!isLinkedSheet) {
    let directory = path.dirname(urls[0]);
    spritesheet.linkedSheets.forEach((linkedSheet, sheetIndex) => {
      let cacheableAssets = getCacheableAssets(
        [`${directory}/${spritesheet.data.meta.related_multi_packs[sheetIndex]}`],
        linkedSheet,
        true,
      );
      Object.assign(assets, cacheableAssets);
    });
  }
  return assets;
}
var validImages;
var spritesheetAsset;
var initGetCacheableAssets = __esm(() => {
  "use strict";

  initLoaderParserPriority();
  initResolver();
  initCopySearchParams();
  initExtensions();
  initTexture();
  initPath();
  initSpritesheetClass();
  validImages = [
    "jpg",
    "png",
    "jpeg",
    "avif",
    "webp",
    "basis",
    "etc2",
    "bc7",
    "bc6h",
    "bc5",
    "bc4",
    "bc3",
    "bc2",
    "bc1",
    "eac",
    "astc",
  ];
  __name(getCacheableAssets, "getCacheableAssets");
  spritesheetAsset = {
    extension: ExtensionType.Asset,
    cache: {
      test: __name((asset) => asset instanceof SpritesheetExport, "test"),
      getCacheableAssets: __name(
        (urls, spritesheet) => getCacheableAssets(urls, spritesheet, false),
        "getCacheableAssets",
      ),
    },
    resolver: {
      extension: { type: ExtensionType.ResolveParser, name: "resolveSpritesheet" },
      test: __name((url) => {
        let parts = url.split("?")[0].split(".");
        let extension = parts.pop();
        let imageFormat = parts.pop();
        return extension === "json" && validImages.includes(imageFormat);
      }, "test"),
      parse: __name((url) => {
        let parts = url.split(".");
        return {
          resolution: parseFloat(Resolver.RETINA_PREFIX.exec(url)?.[1] ?? "1"),
          format: parts[parts.length - 2],
          src: url,
        };
      }, "parse"),
    },
    loader: {
      name: "spritesheetLoader",
      id: "spritesheet",
      extension: { type: ExtensionType.LoadParser, priority: LoaderParserPriority.Normal, name: "spritesheetLoader" },
      async testParse(json, asset) {
        return path.extname(asset.src).toLowerCase() === ".json" && !!json.frames;
      },
      async parse(json, asset, loader) {
        let { texture: data, imageFilename, textureOptions, cachePrefix } = asset?.data ?? {};
        let baseDir = path.dirname(asset.src);
        if (baseDir && baseDir.lastIndexOf("/") !== baseDir.length - 1) {
          baseDir += "/";
        }
        let texture;
        if (data instanceof Texture) texture = data;
        else {
          let imagePath = copySearchParams(baseDir + (imageFilename ?? json.meta.image), asset.src);
          texture = (await loader.load([{ src: imagePath, data: textureOptions }]))[imagePath];
        }
        let spritesheetExport = new SpritesheetExport({ texture: texture.source, data: json, cachePrefix });
        await spritesheetExport.parse();
        let related_multi_packs = json?.meta?.related_multi_packs;
        if (Array.isArray(related_multi_packs)) {
          let packLoads = [];
          for (let packName of related_multi_packs) {
            if (typeof packName != "string") continue;
            let packUrl = baseDir + packName;
            if (!asset.data?.ignoreMultiPack) {
              packUrl = copySearchParams(packUrl, asset.src);
              packLoads.push(loader.load({ src: packUrl, data: { textureOptions, ignoreMultiPack: true } }));
            }
          }
          let linkedSheets = await Promise.all(packLoads);
          spritesheetExport.linkedSheets = linkedSheets;
          linkedSheets.forEach((linkedSheet) => {
            linkedSheet.linkedSheets = [spritesheetExport].concat(
              spritesheetExport.linkedSheets.filter((otherSheet) => otherSheet !== linkedSheet),
            );
          });
        }
        return spritesheetExport;
      },
      async unload(spritesheet, asset, loader) {
        await loader.unload(spritesheet.textureSource._sourceOrigin);
        spritesheet.destroy(false);
      },
    },
  };
});
