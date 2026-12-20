function getCacheableAssets(i, e, t) {
  let r = {};
  i.forEach((a) => {
    r[a] = e;
  });
  Object.keys(e.textures).forEach((a) => {
    r[`${e.cachePrefix}${a}`] = e.textures[a];
  });
  if (!t) {
    let a = path.dirname(i[0]);
    e.linkedSheets.forEach((s, o) => {
      let cacheableAssets = getCacheableAssets([`${a}/${e.data.meta.related_multi_packs[o]}`], s, true);
      Object.assign(r, cacheableAssets);
    });
  }
  return r;
}
var validImages;
var spritesheetAsset;
var ___Qe = __esm(() => {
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
      test: __name((i) => i instanceof SpritesheetExport, "test"),
      getCacheableAssets: __name((i, e) => getCacheableAssets(i, e, false), "getCacheableAssets"),
    },
    resolver: {
      extension: { type: ExtensionType.ResolveParser, name: "resolveSpritesheet" },
      test: __name((i) => {
        let t = i.split("?")[0].split(".");
        let r = t.pop();
        let a = t.pop();
        return r === "json" && validImages.includes(a);
      }, "test"),
      parse: __name((i) => {
        let e = i.split(".");
        return { resolution: parseFloat(Resolver.RETINA_PREFIX.exec(i)?.[1] ?? "1"), format: e[e.length - 2], src: i };
      }, "parse"),
    },
    loader: {
      name: "spritesheetLoader",
      id: "spritesheet",
      extension: { type: ExtensionType.LoadParser, priority: LoaderParserPriority.Normal, name: "spritesheetLoader" },
      async testParse(i, e) {
        return path.extname(e.src).toLowerCase() === ".json" && !!i.frames;
      },
      async parse(i, e, t) {
        let { texture: data, imageFilename: data2, textureOptions: data3, cachePrefix: o } = e?.data ?? {};
        let d = path.dirname(e.src);
        if (d && d.lastIndexOf("/") !== d.length - 1) {
          d += "/";
        }
        let c;
        if (data instanceof Texture) c = data;
        else {
          let b = copySearchParams(d + (data2 ?? i.meta.image), e.src);
          c = (await t.load([{ src: b, data: data3 }]))[b];
        }
        let spritesheetExport = new SpritesheetExport({ texture: c.source, data: i, cachePrefix: o });
        await spritesheetExport.parse();
        let related_multi_packs = i?.meta?.related_multi_packs;
        if (Array.isArray(related_multi_packs)) {
          let b = [];
          for (let u of related_multi_packs) {
            if (typeof u != "string") continue;
            let p = d + u;
            if (!e.data?.ignoreMultiPack) {
              p = copySearchParams(p, e.src);
              b.push(t.load({ src: p, data: { textureOptions: data3, ignoreMultiPack: true } }));
            }
          }
          let _ = await Promise.all(b);
          spritesheetExport.linkedSheets = _;
          _.forEach((u) => {
            u.linkedSheets = [spritesheetExport].concat(spritesheetExport.linkedSheets.filter((p) => p !== u));
          });
        }
        return spritesheetExport;
      },
      async unload(i, e, t) {
        await t.unload(i.textureSource._sourceOrigin);
        i.destroy(false);
      },
    },
  };
});
