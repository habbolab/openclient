// patch 070-group-badges
var ocBadges = (() => {
  const SIZE = 39;
  const CELL = 13;
  const PARTS = "https://images.habbo.com/c_images/Badgeparts/";
  const BADGE = /\/habbo-imaging\/badge\/([a-z0-9]+)\.(png|gif)(?:[?#]|$)/i;
  const HABBO = /(^|\.)habbo\.[a-z.]+$/i;
  // symbol code to GuildEditorData layer part id, read off the hotel's part list
  const LATER = { 114: 210, 141: 209, 155: 212, 158: 211 };
  const symbolId = (code) => {
    if (code <= 44) return code + 20;
    if (code <= 67) return code + 24;
    if (code <= 103) return code + 105;
    let id = 122;
    for (let at = 104; at < code; at++) if (!(at in LATER)) id++;
    return LATER[code] ?? id;
  };
  const made = new Map();
  const missing = new Set();
  let editor = null;
  let asking = false;
  let clientAsked = false;

  const editorData = () =>
    (editor ??= new Promise((done, failed) => {
      const oc = globalThis.oc;
      if (!oc?.tap) return failed(new Error("the client has not started"));
      const timer = setTimeout(() => {
        stop();
        own();
        editor = null;
        failed(new Error("no badge parts from the game"));
      }, 10000);
      const own = oc.tap.outgoing((message) => {
        if (/GetGuildEditorData/.test(message.name) && !asking) clientAsked = true;
      });
      const stop = oc.tap.incoming((message) => {
        const data = message.values?.data;
        if (!/GuildEditorData/.test(message.name) || !data) return;
        clearTimeout(timer);
        stop();
        own();
        if (!clientAsked) message.block();
        const byId = (list) => new Map(list.map((item) => [item.id, item]));
        done({ bases: [...data.baseParts].sort((a, b) => a.id - b.id), parts: byId([...data.baseParts, ...data.layerParts]), colors: byId(data.badgeColors) });
      });
      try {
        asking = true;
        oc.send("GetGuildEditorData");
      } catch (error) {
        clearTimeout(timer);
        stop();
        own();
        editor = null;
        failed(error);
      } finally {
        asking = false;
      }
    }));

  const image = (name) =>
    new Promise((done, failed) => {
      const picture = new Image();
      picture.crossOrigin = "anonymous";
      picture.onload = () => done(picture);
      picture.onerror = () => failed(new Error(`${name} did not load`));
      picture.src = `${PARTS}badgepart_${name.replace(/\.(gif|png)$/, "")}.png`;
    });

  const place = (picture, position) => {
    const clamp = (value, size) => Math.floor(Math.min(Math.max(value, 0), SIZE - size));
    return [
      clamp(CELL * (position % 3) + CELL / 2 - picture.width / 2, picture.width),
      clamp(CELL * Math.floor(position / 3) + CELL / 2 - picture.height / 2, picture.height),
    ];
  };

  const compose = async (code) => {
    const data = await editorData();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const context = canvas.getContext("2d");
    for (const [, kind, id, color, position] of code.replace(/[0-9a-f]{32}$/, "").matchAll(/([bst])(\d{2})(\d{2})(\w)/g)) {
      const code = Number(id) + (kind === "t" ? 100 : 0);
      const part = kind === "b" ? data.bases[code - 1] : data.parts.get(symbolId(code));
      if (!part?.fileName) {
        if (!missing.has(`${kind}${code}`)) console.warn(`[badges] no part for ${kind === "b" ? "base" : "symbol"} ${code}`);
        missing.add(`${kind}${code}`);
        continue;
      }
      const [picture, mask] = await Promise.all([image(part.fileName), part.maskFileName ? image(part.maskFileName) : null]);
      const [x, y] = place(picture, /\d/.test(position) ? Number(position) : 4);
      const layer = document.createElement("canvas");
      layer.width = picture.width;
      layer.height = picture.height;
      const paint = layer.getContext("2d");
      paint.drawImage(picture, 0, 0);
      const tint = data.colors.get(Number(color))?.color;
      if (tint != null) {
        paint.globalCompositeOperation = "multiply";
        paint.fillStyle = `#${tint.toString(16).padStart(6, "0")}`;
        paint.fillRect(0, 0, layer.width, layer.height);
        paint.globalCompositeOperation = "destination-in";
        paint.drawImage(picture, 0, 0);
      }
      context.drawImage(layer, x, y);
      if (mask) context.drawImage(mask, x, y);
    }
    return canvas.toDataURL("image/png");
  };

  return {
    source(address) {
      let url;
      try {
        url = new URL(address, location.href);
      } catch {
        return Promise.resolve(address);
      }
      const found = BADGE.exec(url.pathname);
      if (!found || !HABBO.test(url.hostname) || url.origin === location.origin) return Promise.resolve(address);
      const code = found[1].toLowerCase();
      if (!made.has(code)) made.set(code, compose(code).catch(() => (made.delete(code), address)));
      return made.get(code);
    },
  };
})();
// end patch 070-group-badges
