function loadPortraits(assets) {
  let portraits = [];
  for (let entry of portraitSchedule) {
    let content = assets.getAssetByName(entry.asset)?.content;
    if (!(content instanceof BitmapData)) return null;
    let { stars, height, width } = portrait(content, entry.color);
    if (!stars.length) return null;
    portraits.push({ side: entry.side, at: entry.at, color: entry.color, stars, height, width });
  }
  return portraits;
}
__name(loadPortraits, "loadPortraits");
