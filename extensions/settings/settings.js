(() => {
  const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
  const versionOf = (entry) => (entry.version ? `version ${entry.version}` : entry.commit ? `version ${entry.commit.slice(0, 7)}` : "");
  const statusOf = (item, updates) => {
    if (item.enabled === false) return ["Turned off", "999999"];
    if (item.errors?.length) return [`${plural(item.errors.length, "error")}: ${item.errors.at(-1).message}`, "c0392b"];
    const fresh = updates[item.id];
    if (fresh) return [`Update ready${fresh.version ? `: version ${fresh.version}` : ""}`, "c27c0e"];
    return ["Running", "3f9b4c"];
  };
  const countsOf = (installed, updates) => {
    const running = installed.filter((item) => item.enabled !== false).length;
    const broken = installed.filter((item) => item.errors?.length).length;
    const waiting = Object.keys(updates).length;
    return `${installed.length} installed, ${running} running${broken ? `, ${broken} with errors` : ""}${waiting ? `, ${waiting} to update` : ""}.`;
  };
  const updateLine = (item, fresh, { checked, checkError }) => {
    const have = item.version || item.commit?.slice(0, 7);
    const version = item.builtIn ? "Comes with openclient" : fresh ? `${versionOf(fresh) || "A new version"}${have ? `, you have ${have}` : ""}` : versionOf(item) || "Installed";
    const [status, colour] = item.builtIn ? ["", "999999"] : fresh ? ["Update ready", "c27c0e"] : checkError ? ["Could not check", "c0392b"] : checked ? ["Up to date", "3f9b4c"] : ["", "999999"];
    return { version: version.charAt(0).toUpperCase() + version.slice(1), status, colour };
  };
  const CHECKS_AT_ONCE = 4;
  const collectUpdates = async (items, check, atOnce = CHECKS_AT_ONCE) => {
    const failures = [];
    const waiting = items.filter((item) => !item.builtIn);
    const found = [];
    const worker = async () => {
      for (let item; (item = waiting.shift()); ) {
        try {
          found.push([item.id, await check(item)]);
        } catch (error) {
          failures.push(error);
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(atOnce, waiting.length) }, worker));
    return { updates: Object.fromEntries(found.filter(([, fresh]) => fresh)), failures };
  };
  if (typeof oc == "undefined") return void (globalThis.settingsWindow = { CHECKS_AT_ONCE, plural, versionOf, statusOf, countsOf, updateLine, collectUpdates });

  const ext = oc.extension();
  const { node, variable, background, container, label, picture, action: button, field, card, well, banner, sidebar } = ext.ui.xml;
  const W = 600;
  const H = 600;
  const NAV = { x: 8, y: 98, w: 168, h: 456 };
  const PAGE = { x: 184, y: 98, w: 400, h: 456 };
  const CELL = 56;
  const LOCAL = location.protocol === "file:";
  const SHARED = "Local file";
  const USES = {
    packets: "Reads and changes the messages between the client and the hotel.",
    send: "Sends messages to the hotel for you.",
    game: "Reads the room, the users and the furni.",
    storage: "Keeps its own data in this browser.",
  };
  const SHORT_USES = { packets: "packets", send: "sending", game: "the room", storage: "storage" };
  const NOTE_FOR = 6000;
  const CHECK_AFTER_LOGIN = 30000;
  const CHECK_EVERY = 20 * 3600 * 1000;
  const CHECK_ON_OPEN = 10 * 60 * 1000;
  const SEARCH_AFTER = 150;
  const FRAME_PARAMS = 1073774593;
  const GRID_PARAMS = 2065;
  const LIST_PARAMS = 2064;
  const CLICKABLE_PARAMS = 17;
  const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 64" width="48" height="48"><g stroke="#0b0b0b" stroke-width="2.5" stroke-linejoin="round"><path d="M28 6 52 18 28 30 4 18Z" fill="#f3f3ee"/><path d="M4 18 28 30v28L4 46Z" fill="#9fc2d6"/><path d="M52 18 28 30v28l24-12Z" fill="#377998"/></g></svg>`;

  const SECTIONS = [
    ["extensions", "Extensions"],
    ["store", "Store"],
    ["updates", "Updates"],
    ["settings", "Settings"],
  ];

  const state = {
    section: "extensions",
    installed: [],
    updates: {},
    picked: null,
    checking: false,
    checked: false,
    checkError: "",
    store: [],
    storeState: "idle",
    storeError: "",
    storePicked: null,
    query: "",
    confirm: null,
    linkFound: null,
    filesFound: null,
    reading: null,
    readingFrom: null,
    note: "",
  };

  const ACTIONS = {
    ext: [["ext_readme", "Read more", ""], ["ext_settings", "Settings", ""], ["ext_restart", "Start again", ""], ["ext_remove", "Remove", "red"]],
    store: [["store_readme", "Read more", ""]],
  };
  const preview = (prefix, primary) =>
    card(0, 0, PAGE.w, 196, `${prefix}_preview`,
      background(10, 10, 68, 68, "ffe9e9e1", "", picture(2, 2, 64, 64, `${prefix}_icon`)) +
      label(90, 10, PAGE.w - 220, 22, "", `${prefix}_name`, { tint: "222222", style: "u_bold", size: 16 }) +
      label(90, 34, PAGE.w - 220, 17, "", `${prefix}_byline`, { tint: "777777" }) +
      label(90, 55, PAGE.w - 220, 17, "", `${prefix}_status`, { style: "u_bold" }) +
      button(PAGE.w - 112, 10, 100, primary[0], primary[1], primary[2], 30) +
      (prefix === "ext" ? button(PAGE.w - 112, 46, 100, "ext_open", "Open", "", 28) : "") +
      label(10, 88, PAGE.w - 22, 38, "", `${prefix}_text`, { tint: "333333", wrap: true }) +
      label(10, 128, PAGE.w - 22, 30, "", `${prefix}_uses`, { tint: "888888", wrap: true }) +
      ACTIONS[prefix].map(([name, caption, kind]) => button(10, 160, 88, name, caption, kind, 28)).join(""));

  const grid = (x, y, w, h, name) =>
    well(x, y, w, h, `${name}_well`,
      node("scrollable_itemgrid_vertical", { x: 4, y: 4, width: w - 8, height: h - 8, params: GRID_PARAMS, style: 3, name }, "",
        variable("spacing", "4", "int")));

  const extensionsPage = () =>
    container(0, 0, PAGE.w, PAGE.h, "page_extensions",
      preview("ext", ["ext_toggle", "Turn off", "red"]) +
      label(2, 204, 200, 17, "Installed", "", { tint: "666666", style: "u_bold" }) +
      grid(0, 222, PAGE.w, 156, "ext_grid") +
      label(2, 386, 300, 17, "Add from a link or a file", "", { tint: "666666", style: "u_bold" }) +
      field(0, 406, PAGE.w - 208, "ext_link", "GitHub or extension.json link") +
      button(PAGE.w - 200, 405, 96, "ext_add", "Add") +
      button(PAGE.w - 96, 405, 96, "ext_file", "From a file") +
      label(2, 434, PAGE.w - 4, 17, LOCAL ? SHARED : "Not reviewed: it can do anything with your account.", "", { tint: "999999" }));

  const storePage = () =>
    container(0, 0, PAGE.w, PAGE.h, "page_store",
      preview("store", ["store_install", "Install", "green"]) +
      field(0, 204, PAGE.w - 104, "store_search", "Search the store") +
      button(PAGE.w - 96, 203, 96, "store_refresh", "Refresh") +
      grid(0, 234, PAGE.w, 190, "store_grid") +
      label(2, 432, PAGE.w - 4, 17, "", "store_footer", { tint: "777777" }), { visible: "false" });

  const readerPage = () =>
    container(0, 0, PAGE.w, PAGE.h, "page_reader",
      button(0, 0, 90, "reader_back", "Back") +
      label(100, 4, PAGE.w - 100, 17, "", "reader_where", { tint: "999999" }) +
      card(0, 32, PAGE.w, PAGE.h - 32, "reader_card",
        node("scrollable_itemlist_vertical", { x: 10, y: 8, width: PAGE.w - 22, height: PAGE.h - 50, params: LIST_PARAMS, style: 3, name: "reader_list" }, "",
          variable("spacing", "6", "int"))), { visible: "false" });

  const updatesPage = () =>
    container(0, 0, PAGE.w, PAGE.h, "page_updates",
      label(2, 6, PAGE.w - 216, 17, "", "upd_checked", { tint: "777777" }) +
      button(PAGE.w - 206, 0, 100, "upd_check", "Check now", "", 28) +
      button(PAGE.w - 100, 0, 100, "upd_all", "Update all", "green", 28) +
      well(0, 34, PAGE.w, PAGE.h - 34, "upd_well",
        node("scrollable_itemlist_vertical", { x: 4, y: 4, width: PAGE.w - 8, height: PAGE.h - 42, params: LIST_PARAMS, style: 3, name: "upd_list" }, "",
          variable("spacing", "4", "int"))), { visible: "false" });

  const settingsPage = () =>
    container(0, 0, PAGE.w, PAGE.h, "page_settings",
      label(2, 0, 300, 17, "Store", "", { tint: "666666", style: "u_bold" }) +
      card(0, 20, PAGE.w, 66, "",
        label(10, 8, PAGE.w - 22, 17, "Store index", "", { tint: "555555" }) +
        field(10, 30, PAGE.w - 22, "set_store")) +
      button(0, 96, 110, "set_save", "Save") +
      button(116, 96, 140, "set_defaults", "Use the defaults") +
      label(264, 100, PAGE.w - 264, 17, "", "set_saved", { tint: "3f9b4c" }) +
      label(2, 142, 300, 17, "This client", "", { tint: "666666", style: "u_bold" }) +
      card(0, 162, PAGE.w, 76, "",
        label(10, 10, PAGE.w - 22, 17, "", "set_release", { tint: "333333" }) +
        label(10, 30, PAGE.w - 22, 17, "", "set_counts", { tint: "333333" }) +
        label(10, 50, PAGE.w - 22, 17, "github.com/habbolab/openclient", "", { tint: "52819a" })), { visible: "false" });

  const layout = () =>
    `<?xml version="1.0" encoding="UTF-8"?><layout name="openclient" width="${W}" height="${H}" version="0.1"><window>${node(
      "frame", { x: 90, y: 30, width: W, height: H, params: FRAME_PARAMS, style: 3, name: "openclient_frame", caption: "openclient", color: "0xff418db0" },
      banner(W) +
      sidebar(NAV.x, NAV.y, NAV.w, NAV.h, SECTIONS,
        background(8, NAV.h - 74, NAV.w - 16, 1, "ffb4b4ae") +
        label(10, NAV.h - 64, NAV.w - 20, 17, "openclient", "", { tint: "666666", style: "u_bold" }) +
        label(10, NAV.h - 46, NAV.w - 20, 17, "", "nav_release", { tint: "888888" }) +
        label(10, NAV.h - 28, NAV.w - 20, 17, "habbolab.github.io", "", { tint: "52819a" })) +
      container(PAGE.x, PAGE.y, PAGE.w, PAGE.h, "pages", extensionsPage() + updatesPage() + storePage() + readerPage() + settingsPage()))}</window></layout>`;

  const images = new Map();
  const loadImage = (address) => {
    if (!images.has(address))
      images.set(address, new Promise((done, failed) => {
        const element = new Image();
        if (!address.startsWith("data:")) element.crossOrigin = "anonymous";
        element.onload = () => done(element);
        element.onerror = () => failed(new Error("no image"));
        element.src = address;
      }));
    return images.get(address);
  };
  const pixelsOf = (draw, width, height = width) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const paint = canvas.getContext("2d");
    paint.imageSmoothingEnabled = false;
    draw(paint);
    return paint.getImageData(0, 0, width, height).data;
  };
  const bitmapOf = (size, pixels, height = size) => oc.class("BitmapData").fromRgbaBytes(size, height, pixels);
  const letterPixels = (name, accent, size) =>
    pixelsOf((paint) => {
      paint.fillStyle = "#0b0b0b";
      paint.fillRect(2, 2, size - 4, size - 4);
      paint.fillStyle = accent || "#377998";
      paint.fillRect(4, 4, size - 8, size - 8);
      paint.fillStyle = "rgba(0,0,0,0.2)";
      paint.fillRect(4, size - Math.round(size / 5), size - 8, Math.round(size / 5) - 4);
      paint.fillStyle = "#ffffff";
      paint.font = `bold ${Math.round(size * 0.42)}px Ubuntu, sans-serif`;
      paint.textAlign = "center";
      paint.textBaseline = "middle";
      paint.fillText(String(name).trim().charAt(0).toUpperCase(), size / 2, size / 2);
    }, size);
  const bounds = (element) => {
    const canvas = document.createElement("canvas");
    canvas.width = element.width;
    canvas.height = element.height;
    const paint = canvas.getContext("2d");
    paint.drawImage(element, 0, 0);
    let pixels;
    try {
      pixels = paint.getImageData(0, 0, canvas.width, canvas.height).data;
    } catch {
      return [0, 0, element.width, element.height];
    }
    let [left, top, right, bottom] = [canvas.width, canvas.height, -1, -1];
    for (let y = 0; y < canvas.height; y++)
      for (let x = 0; x < canvas.width; x++)
        if (pixels[(y * canvas.width + x) * 4 + 3]) {
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
    return right < 0 ? [0, 0, element.width, element.height] : [left, top, right - left + 1, bottom - top + 1];
  };
  const letterTile = (name, accent, size) => bitmapOf(size, letterPixels(name, accent, size));
  const drawIcon = async (item, size) => {
    if (item.icon) {
      try {
        const element = await loadImage(item.icon);
        const [x, y, w, h] = bounds(element);
        const scale = Math.min(1, size / w, size / h);
        const [width, height] = [Math.round(w * scale), Math.round(h * scale)];
        return pixelsOf((paint) => {
          paint.imageSmoothingEnabled = scale < 1;
          paint.drawImage(element, x, y, w, h, Math.floor((size - width) / 2), Math.floor((size - height) / 2), width, height);
        }, size);
      } catch {}
    }
    return letterPixels(item.name, item.color, size);
  };
  const drawn = new Map();
  const iconKey = (item, size) => `${size} ${item.name} ${item.color ?? ""} ${item.icon ?? ""}`;
  const iconNow = (item, size) => {
    const pixels = drawn.get(iconKey(item, size));
    return pixels ? bitmapOf(size, pixels) : null;
  };
  const iconOf = async (item, size) => {
    const key = iconKey(item, size);
    if (!drawn.has(key)) drawn.set(key, await drawIcon(item, size));
    return bitmapOf(size, drawn.get(key));
  };
  const showIcon = (image, item, size) => {
    const ready = iconNow(item, size);
    if (ready) image.bitmap = ready;
    else
      iconOf(item, size).then((bitmap) => {
        if (!image.disposed) image.bitmap = bitmap;
      });
  };

  let view = null;
  const { find, setText, show, tint, onClick, onChange, valueOf, fill: fillInput } = ext.ui.controls(() => view);
  const setBitmap = async (name, pending) => {
    const element = find(name);
    if (!element) return;
    const bitmap = await pending;
    if (find(name) === element) element.bitmap = bitmap;
  };

  const installedIds = () => new Set(state.installed.map((item) => item.id));
  const byline = (item) => [item.author && `by ${item.author}`, item.version && `version ${item.version}`, item.builtIn && "built in"].filter(Boolean).join(", ");
  const usesText = (item) => (item.uses?.length ? `Uses: ${item.uses.map((use) => SHORT_USES[use] ?? use).join(", ")}.` : "");
  const storeHost = () => {
    try {
      return new URL(oc.extensions.storeAddress()).host;
    } catch {
      return "";
    }
  };
  const once = (run) => {
    let busy = false;
    return async (...args) => {
      if (busy) return;
      busy = true;
      try {
        return await run(...args);
      } finally {
        busy = false;
      }
    };
  };
  const counts = () => countsOf(state.installed, state.updates);

  const headings = {
    extensions: () => ["Your extensions", state.note || counts()],
    store: () => ["Extension store", state.note || (state.storeState === "ready" ? plural(state.store.length, "extension") : state.storeState === "failed" ? "Not loaded" : "Loading")],
    updates: () => {
      const waiting = Object.keys(state.updates).length;
      const checked = ext.storage.get("checked", 0);
      return ["Updates", state.note || (state.checking ? "Checking" : waiting ? `${plural(waiting, "update")} ready` : state.checkError ? "Could not check" : checked ? "Up to date" : "Not checked yet")];
    },
    settings: () => ["Settings", state.note || storeHost()],
    reader: () => [state.reading?.name ?? "", byline(state.reading ?? {})],
  };

  const MARK_SIZE = 48;
  let mark = null;
  const markPixels = () => (mark ??= loadImage(`data:image/svg+xml,${encodeURIComponent(MARK)}`).then((element) => pixelsOf((paint) => paint.drawImage(element, 0, 0, MARK_SIZE, MARK_SIZE), MARK_SIZE)));
  const renderHeader = () => {
    const [title, text] = headings[state.section]();
    setText("head_title", title);
    setText("head_text", text);
    if (state.section === "reader" && state.reading) setBitmap("head_icon", iconOf(state.reading, 48));
    else setBitmap("head_icon", markPixels().then((pixels) => bitmapOf(MARK_SIZE, pixels)));
  };

  const renderNavigation = () => {
    for (const [id] of SECTIONS) {
      const on = state.section === id || (state.section === "reader" && state.readingFrom === id);
      show(`nav_${id}_on`, on);
      tint(`nav_${id}_title`, on ? "ffffff" : "666666");
    }
  };

  const cell = (item, picked, dim, flagged) => {
    const element = ext.ui.build(`<?xml version="1.0" encoding="UTF-8"?><layout name="cell" width="${CELL}" height="${CELL}" version="0.1"><window>${node(
      "region", { x: 0, y: 0, width: CELL, height: CELL, params: CLICKABLE_PARAMS, style: 0, name: `cell_${item.id}`, treshold: 0 },
      background(0, 0, CELL, CELL, picked ? "ff63c5e9" : "ffa1a19b", "", background(2, 2, CELL - 4, CELL - 4, picked ? "ffd6eef8" : "fff4f4ee")) +
      picture(0, 0, CELL, CELL, "image") +
      (flagged ? background(CELL - 14, 4, 10, 10, "ff0b0b0b", "", background(1, 1, 8, 8, "ffffb53c")) : ""))}</window></layout>`);
    const image = element.findChildByName("image");
    showIcon(image, item, 50);
    if (dim) image.blend = 0.35;
    return element;
  };

  const drawnAs = new WeakMap();
  const unchanged = (target, key) => {
    if (drawnAs.get(target) === key) return true;
    drawnAs.set(target, key);
    return false;
  };
  const listed = new WeakMap();
  const fillGrid = (name, items, pickedId, dim, pick) => {
    const target = find(name);
    if (!target) return;
    const flagged = (item) => Boolean(state.updates[item.id]) && name === "ext_grid";
    if (unchanged(target, JSON.stringify(items.map((item) => [item.id, iconKey(item, 50), item.id === pickedId, dim(item), flagged(item)])))) return;
    // The same list drawn again, as after a click, stays where you scrolled it.
    const ids = items.map((item) => item.id).join();
    const scroll = listed.get(target) === ids ? target.scrollV : 0;
    listed.set(target, ids);
    target.destroyGridItems();
    for (const item of items) {
      const element = cell(item, item.id === pickedId, dim(item), flagged(item));
      const choose = ext.guard(() => pick(item), "picking an extension");
      element.procedure = (event) => event.type === oc.class("WindowMouseEvent").DOWN && choose();
      target.addGridItem(element);
    }
    target.scrollV = scroll;
  };

  const renderPreview = (prefix, item, status) => {
    if (!item) {
      setText(`${prefix}_name`, prefix === "store" ? (state.storeState === "loading" ? "Loading the store" : "Pick an extension") : "Nothing installed yet");
      for (const part of ["byline", "status", "text", "uses"]) setText(`${prefix}_${part}`, "");
      if (prefix === "store" && state.storeState === "failed") setText("store_text", `The store did not load: ${state.storeError}`);
      setBitmap(`${prefix}_icon`, Promise.resolve(letterTile("?", "#9a9a9a", 64)));
      return;
    }
    setText(`${prefix}_name`, item.name);
    setText(`${prefix}_byline`, byline(item));
    setText(`${prefix}_status`, status[0]);
    tint(`${prefix}_status`, status[1]);
    setText(`${prefix}_text`, item.description || "No description.");
    setText(`${prefix}_uses`, usesText(item));
    setBitmap(`${prefix}_icon`, iconOf(item, 64));
  };

  const arrangeActions = (prefix, visible) => {
    let x = 10;
    for (const [name] of ACTIONS[prefix]) {
      const element = find(name);
      if (!element) continue;
      element.visible = Boolean(visible[name]);
      if (!element.visible) continue;
      element.x = x;
      x += element.width + 6;
    }
  };
  const updateRow = (item, width) => {
    const fresh = state.updates[item.id];
    const { version, status, colour } = updateLine(item, fresh, state);
    const element = ext.ui.build(`<?xml version="1.0" encoding="UTF-8"?><layout name="row" width="${width}" height="58" version="0.1"><window>${card(0, 0, width, 58, "row",
      node("region", { x: 0, y: 0, width: width - 110, height: 56, params: CLICKABLE_PARAMS, style: 0, name: "open", treshold: 0 },
        background(4, 4, 48, 48, "ffe9e9e1", "", picture(0, 0, 48, 48, "image")) +
        label(62, 9, width - 180, 18, item.name, "", { tint: "222222", style: "u_bold" }) +
        label(62, 29, width - 180, 17, version, "", { tint: "777777" })) +
      (fresh ? button(width - 102, 15, 92, "update", "Update", "green", 28) : label(width - 112, 19, 100, 17, status, "", { tint: colour, style: "u_bold", align: "right" })))}</window></layout>`);
    const image = element.findChildByName("image");
    showIcon(image, item, 48);
    const open = ext.guard(() => read(item, "updates"), "opening an extension");
    element.findChildByName("open").procedure = (event) => event.type === oc.class("WindowMouseEvent").DOWN && open();
    element.findChildByName("update")?.addEventListener(oc.class("WindowMouseEvent").CLICK, ext.guard(once(async () => {
      say(`Updating ${item.name}`);
      try {
        await updateOne(item);
        say(`${item.name} is up to date.`);
      } catch (error) {
        say(String(error.message ?? error));
      }
      await refreshInstalled();
    }), "updating an extension"));
    return element;
  };
  const renderUpdates = () => {
    const checked = ext.storage.get("checked", 0);
    setText("upd_checked", state.checking ? "Checking" : state.checkError ? `Could not check: ${state.checkError}` : checked ? `Checked ${new Date(checked).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}` : "Not checked yet");
    setText("upd_check", state.checking ? "Checking" : "Check now");
    const waiting = Object.keys(state.updates).length > 0;
    show("upd_all", waiting);
    const check = find("upd_check");
    if (check) check.x = PAGE.w - (waiting ? 206 : 100);
    const list = find("upd_list");
    if (!list) return;
    const rank = (item) => (state.updates[item.id] ? 0 : item.builtIn ? 2 : 1);
    const items = [...state.installed].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
    if (unchanged(list, JSON.stringify([state.checked, state.checkError, items.map((item) => [iconKey(item, 48), item.builtIn, item.enabled, item.version, item.commit, item.errors?.length, state.updates[item.id] ?? null])]))) return;
    list.destroyListItems();
    const fits = state.installed.length * 62 <= PAGE.h - 42;
    for (const item of items) list.addListItem(updateRow(item, PAGE.w - (fits ? 10 : 26)));
  };
  const pickedExtension = () => state.installed.find((item) => item.id === state.picked) ?? state.installed[0] ?? null;
  const renderExtensions = () => {
    const item = pickedExtension();
    state.picked = item?.id ?? null;
    renderPreview("ext", item, item ? statusOf(item, state.updates) : ["", "333333"]);
    setText("ext_toggle", item?.enabled === false ? "Turn on" : "Turn off");
    const toggle = find("ext_toggle");
    if (toggle) toggle.color = item?.enabled === false ? 0x01a101 : 0xe33934;
    show("ext_toggle", Boolean(item) && !item.core);
    show("ext_open", Boolean(item?.opens) && item.enabled !== false && !item.core);
    arrangeActions("ext", {
      ext_readme: Boolean(item),
      ext_settings: Boolean(item?.settings?.length) && Boolean(item.running),
      ext_restart: Boolean(item) && item.enabled !== false && !item.core,
      ext_remove: Boolean(item) && !item.builtIn,
    });
    setText("ext_add", state.linkFound || state.filesFound ? "Add anyway" : "Add");
    fillGrid("ext_grid", state.installed, state.picked, (entry) => entry.enabled === false, (entry) => {
      state.picked = entry.id;
      renderExtensions();
    });
  };

  const shownStore = () => {
    const query = state.query.trim().toLowerCase();
    return state.store.filter((item) => !query || `${item.name} ${item.author} ${item.description}`.toLowerCase().includes(query));
  };
  const pickedStore = () => shownStore().find((item) => item.id === state.storePicked) ?? shownStore()[0] ?? null;
  const storeStatus = (item, installed, blocked) => {
    if (!item) return ["", "333333"];
    if (installed) return ["Installed", "3f9b4c"];
    if (blocked) return [`Needs openclient ${item.needs} or newer`, "c0392b"];
    return item.reviewed ? ["Reviewed for the store", "377998"] : ["Not reviewed: it can do anything with your account", "c0392b"];
  };
  const renderStore = () => {
    const item = pickedStore();
    if (item) state.storePicked = item.id;
    const have = installedIds();
    const installed = item && have.has(item.id);
    const blocked = item && !installed && item.needs;
    renderPreview("store", item, storeStatus(item, installed, blocked));
    show("store_install", Boolean(item) && !blocked);
    arrangeActions("store", { store_readme: Boolean(item) });
    setText("store_install", installed ? "Open" : state.confirm === item?.id ? "Install anyway" : "Install");
    tint("store_footer", LOCAL && state.confirm === item?.id ? "c0392b" : "777777");
    setText("store_footer", LOCAL && state.confirm === item?.id ? SHARED : state.storeState === "ready" ? `${shownStore().length} of ${state.store.length} extensions, from ${storeHost()}` : state.storeState === "failed" ? "The store did not load." : "Loading the store");
    fillGrid("store_grid", shownStore(), state.storePicked, (entry) => have.has(entry.id), (entry) => {
      state.storePicked = entry.id;
      state.confirm = null;
      renderStore();
    });
  };

  const markdownBlocks = (source) =>
    ext.ui.markdownBlocks(source).map((block) => (block.kind === "h1" || block.kind === "h2" ? { kind: "heading", text: block.text } : block.kind === "li" ? { kind: "text", text: `- ${block.text}` } : block.kind === "p" ? { kind: "text", text: block.text } : block));

  const short = (address) => {
    const plain = String(address).replace(/^https?:\/\//, "").replace(/\/$/, "");
    return plain.length > 44 ? `${plain.slice(0, 20)}...${plain.slice(-20)}` : plain;
  };
  let readerRun = 0;
  const renderReader = async () => {
    const run = ++readerRun;
    const item = state.reading;
    const list = find("reader_list");
    if (!item || !list) return;
    setText("reader_where", { store: "Extension store", updates: "Updates" }[state.readingFrom] ?? "Your extensions");
    const width = PAGE.w - 40;
    const add = (block) => {
      const style = block.kind === "heading" ? { tint: "222222", style: "u_bold", size: 14 } : block.kind === "code" ? { tint: "335566" } : { tint: "333333" };
      const text = block.text;
      const element = ext.ui.build(`<?xml version="1.0" encoding="UTF-8"?><layout name="block" width="${width}" height="20" version="0.1"><window>${label(0, 0, width, 400, text, "block", { ...style, wrap: true })}</window></layout>`);
      list.addListItem(element);
      element.width = width;
      element.height = Math.max(18, element.textHeight + 4);
    };
    const facts = [
      ...(item.uses?.length ? [{ kind: "heading", text: "What it can do" }, ...item.uses.map((use) => ({ kind: "text", text: `- ${USES[use] ?? use}` }))] : []),
      { kind: "heading", text: "Details" },
      { kind: "text", text: [item.source && `Source: ${short(item.source)}`, item.homepage && `Homepage: ${short(item.homepage)}`, item.commit && `Version ${item.commit.slice(0, 7)}`, item.installed && `Installed ${new Date(item.installed).toLocaleString()}`].filter(Boolean).join("\n") || "Comes with openclient." },
      ...(item.errors?.length ? [{ kind: "heading", text: "Errors" }, ...item.errors.slice(-5).reverse().map((error) => ({ kind: "code", text: `${new Date(error.time).toLocaleTimeString()}  ${error.what}: ${error.message}` }))] : []),
    ];
    list.destroyListItems();
    add({ kind: "text", text: "Loading" });
    const readme = await oc.extensions.readme(item).catch(() => "");
    if (run !== readerRun || !find("reader_list")) return;
    list.destroyListItems();
    for (const address of item.screenshots ?? []) {
      const image = await loadImage(address).catch(() => null);
      if (run !== readerRun || !find("reader_list")) return;
      if (!image) continue;
      const scale = Math.min(1, width / image.width);
      const [w, h] = [Math.round(image.width * scale), Math.round(image.height * scale)];
      let pixels;
      try {
        pixels = pixelsOf((paint) => {
          paint.imageSmoothingEnabled = scale < 1;
          paint.drawImage(image, 0, 0, w, h);
        }, w, h);
      } catch {
        continue;
      }
      const element = ext.ui.build(`<?xml version="1.0" encoding="UTF-8"?><layout name="shot" width="${width}" height="${h + 6}" version="0.1"><window>${container(0, 0, width, h + 6, "shot_box", picture(0, 0, w, h, "shot"))}</window></layout>`);
      element.findChildByName("shot").bitmap = bitmapOf(w, pixels, h);
      list.addListItem(element);
    }
    const blocks = markdownBlocks(readme || item.description || "No description.");
    if (blocks[0]?.kind === "heading" && blocks[0].text === item.name) blocks.shift();
    for (const block of blocks) add(block);
    for (const block of facts) add(block);
  };

  const render = () => {
    if (!view) return;
    for (const page of ["extensions", "updates", "store", "settings", "reader"]) show(`page_${page}`, state.section === page);
    renderHeader();
    renderNavigation();
    setText("nav_release", oc.release.name.replace(/^openclient\./, ""));
    if (state.section === "extensions") renderExtensions();
    if (state.section === "store") renderStore();
    if (state.section === "updates") renderUpdates();
    if (state.section === "settings") {
      setText("set_release", `Release ${oc.release.name}, built ${oc.release.built}`);
      setText("set_counts", counts());
    }
  };

  const refreshInstalled = async () => {
    state.installed = await oc.extensions.list();
    render();
  };
  let checkRun = null;
  let checkedAt = 0;
  const checkUpdates = () =>
    (checkRun ??= (async () => {
      state.checking = true;
      render();
      try {
        const failures = [];
        const listed = await oc.extensions.store().catch((error) => (failures.push(error), null));
        const found = await collectUpdates(state.installed, (item) => oc.extensions.update(item, listed));
        const updates = found.updates;
        failures.push(...found.failures);
        if (navigator.onLine === false) failures.push(new Error("offline"));
        state.updates = updates;
        state.checkError = failures.length ? String(failures[0]?.message ?? failures[0]) : "";
        if (failures.length) return Object.keys(updates).length;
        checkedAt = Date.now();
        ext.storage.set("checked", checkedAt);
        state.checked = true;
        return Object.keys(updates).length;
      } finally {
        state.checking = false;
        checkRun = null;
        render();
      }
    })());
  const updateOne = async (item) => {
    const fresh = item && state.updates[item.id];
    if (!fresh) return false;
    await oc.extensions.install(fresh.source, { id: item.id, commit: fresh.commit, store: item.store });
    const { [item.id]: _, ...rest } = state.updates;
    state.updates = rest;
    return true;
  };
  const loadStore = async () => {
    state.storeState = "loading";
    render();
    try {
      state.store = await oc.extensions.store();
      state.storeState = "ready";
    } catch (error) {
      state.store = [];
      state.storeError = String(error.message ?? error);
      state.storeState = "failed";
    }
    render();
  };
  const say = (text) => {
    state.note = text;
    render();
    ext.setTimeout(() => {
      if (state.note !== text) return;
      state.note = "";
      render();
    }, NOTE_FOR);
  };
  const finish = (result, done) => say(result?.live === false ? `${done} Reload the page to finish.` : done);

  const go = (section) => {
    state.section = section;
    state.note = "";
    if (section === "store" && state.storeState === "idle") loadStore();
    if (section === "extensions") refreshInstalled();
    if (section === "settings") {
      fillInput("set_store", oc.extensions.storeAddress());
      setText("set_saved", "");
    }
    render();
  };
  const read = (item, from) => {
    state.reading = item;
    state.readingFrom = from;
    state.section = "reader";
    render();
    renderReader();
  };

  const settingsWindows = new Map();
  const settingsWindow = (item) => {
    const context = oc.sdk.contexts.get(item.id);
    if (!context?.active) return null;
    if (settingsWindows.has(item.id)) return settingsWindows.get(item.id);
    const values = context.settings;
    const panel = ext.ui.window({ title: `${item.name} settings`, width: 320, watch: values }, (ui) =>
      item.settings.map((entry) => {
        const caption = entry.label ?? entry.key;
        if (entry.type === "toggle" || typeof entry.default == "boolean") return ui.toggle(caption, values.ref(entry.key));
        if (entry.type === "select") return ui.select(caption, values.ref(entry.key), entry.options ?? []);
        if (entry.type === "number" || typeof entry.default == "number") return ui.number(caption, values.ref(entry.key), entry);
        return ui.input(caption, values.ref(entry.key));
      }));
    settingsWindows.set(item.id, panel);
    return panel;
  };

  const wire = () => {
    for (const [id] of SECTIONS) {
      onClick(`nav_${id}`, () => go(id));
      const icon = find(`nav_${id}_icon`);
      if (icon) ext.ui.bitmap(ext.images[`nav/${id}.png`]).then((bitmap) => (icon.bitmap = bitmap), () => {});
    }
    onClick("ext_toggle", once(async () => {
      const item = pickedExtension();
      if (!item || item.core) return;
      finish(await oc.extensions.enable(item.id, item.enabled === false), `${item.name} is ${item.enabled === false ? "on" : "off"}.`);
      await refreshInstalled();
    }));
    onClick("ext_readme", () => pickedExtension() && read(pickedExtension(), "extensions"));
    onClick("ext_open", () => pickedExtension() && oc.extensions.open(pickedExtension().id));
    onClick("ext_settings", () => pickedExtension() && settingsWindow(pickedExtension())?.open());
    onClick("ext_restart", once(async () => {
      const item = pickedExtension();
      if (!item) return;
      finish(await oc.extensions.restart(item.id), `${item.name} started again.`);
      await refreshInstalled();
    }));
    onClick("upd_check", async () => {
      const found = await checkUpdates();
      say(found ? `${plural(found, "update")} ready.` : state.checkError ? "Could not check." : "Everything is up to date.");
    });
    onClick("upd_all", once(async () => {
      const waiting = state.installed.filter((item) => state.updates[item.id]);
      let done = 0;
      for (const item of waiting) {
        say(`Updating ${item.name}`);
        try {
          if (await updateOne(item)) done++;
        } catch (error) {
          ext.fail(error, `updating ${item.name}`);
        }
      }
      await refreshInstalled();
      say(`${done} of ${waiting.length} updated.`);
    }));
    onClick("ext_remove", once(async () => {
      const item = pickedExtension();
      if (!item || item.builtIn) return;
      finish(await oc.extensions.remove(item.id), `${item.name} is removed.`);
      state.picked = null;
      await refreshInstalled();
    }));
    onChange("ext_link", () => {
      state.linkFound = null;
      state.filesFound = null;
      show("ext_link_hint", !valueOf("ext_link"));
      setText("ext_add", "Add");
    });
    onClick("ext_file", () => {
      const picker = Object.assign(document.createElement("input"), { type: "file", multiple: true, accept: ".zip,.js,.json,.md,.png" });
      picker.addEventListener("change", async () => {
        if (!picker.files.length) return;
        try {
          say("Reading the file");
          const found = await oc.extensions.resolveFiles(picker.files);
          fillInput("ext_link", "");
          state.linkFound = null;
          state.filesFound = [...picker.files];
          setText("ext_add", "Add anyway");
          say(`${found.name} is not reviewed and can do anything with your account. Press Add anyway to install it.`);
        } catch (error) {
          state.filesFound = null;
          say(String(error.message ?? error));
        }
      });
      picker.click();
    });
    onClick("ext_add", once(async () => {
      if (state.filesFound) {
        try {
          const record = await oc.extensions.install(state.filesFound);
          state.picked = record.id;
          say(`${record.name} is installed and running.`);
        } catch (error) {
          say(String(error.message ?? error));
        }
        state.filesFound = null;
        return refreshInstalled();
      }
      const source = valueOf("ext_link").trim();
      if (!source) return say("Paste a GitHub link or the address of an extension.json, or pick a file.");
      try {
        if (state.linkFound !== source) {
          say("Looking it up");
          const found = await oc.extensions.resolve(source);
          state.linkFound = source;
          say(`${found.name} is not reviewed and can do anything with your account. Press Add anyway to install it.`);
          return;
        }
        const record = await oc.extensions.install(source);
        state.linkFound = null;
        fillInput("ext_link", "");
        state.picked = record.id;
        say(`${record.name} is installed and running.`);
      } catch (error) {
        state.linkFound = null;
        say(String(error.message ?? error));
      }
      await refreshInstalled();
    }));
    let searching = null;
    onChange("store_search", () => {
      state.query = valueOf("store_search");
      show("store_search_hint", !state.query);
      searching?.();
      searching = ext.setTimeout(() => {
        searching = null;
        renderStore();
      }, SEARCH_AFTER);
    });
    onClick("store_refresh", loadStore);
    onClick("store_install", once(async () => {
      const item = pickedStore();
      if (!item || (item.needs && !installedIds().has(item.id))) return;
      if (installedIds().has(item.id)) {
        state.picked = item.id;
        return go("extensions");
      }
      if (!item.reviewed && state.confirm !== item.id) {
        state.confirm = item.id;
        return renderStore();
      }
      say(`Installing ${item.name}`);
      try {
        await oc.extensions.install(item.source, { id: item.id, commit: item.commit, store: true });
        say(`${item.name} is installed and running.`);
      } catch (error) {
        say(String(error.message ?? error));
      }
      state.confirm = null;
      state.installed = await oc.extensions.list();
      render();
    }));
    onClick("store_readme", () => pickedStore() && read(pickedStore(), "store"));
    onClick("reader_back", () => go(state.readingFrom ?? "extensions"));
    onChange("set_store", () => show("set_store_hint", !valueOf("set_store")));
    onClick("set_save", () => {
      const store = valueOf("set_store").trim();
      oc.extensions.setSetting("store", store && store !== oc.extensions.defaultStore() ? store : "");
      state.storeState = "idle";
      setText("set_saved", "Saved.");
    });
    onClick("set_defaults", () => {
      fillInput("set_store", oc.extensions.defaultStore());
    });
    onClick("header_button_close", () => close());
  };

  const close = () => view?.parent?.removeChild(view);
  ext.own(() => {
    view?.dispose?.();
    view = null;
  });

  const open = async (section, id) => {
    if (!view) {
      view = ext.ui.build(layout());
      wire();
    }
    if (!view.parent) ext.ui.desktop()?.addChild(view);
    view.activate?.();
    state.installed = await oc.extensions.list();
    if (Date.now() - checkedAt >= CHECK_ON_OPEN) checkUpdates();
    const page = String(section ?? "").toLowerCase();
    if (page === "store") {
      if (id) state.storePicked = id;
      go("store");
    } else if (page === "settings" || page === "updates") go(page);
    else {
      if (id) state.picked = id;
      go("extensions");
    }
  };

  ext.game.on("login", () =>
    ext.setTimeout(async () => {
      if (Date.now() - ext.storage.get("checked", 0) < CHECK_EVERY) return;
      state.installed = await oc.extensions.list();
      const found = await checkUpdates();
      if (found) ext.ui.toast(`${plural(found, "extension update")} ready. Open openclient, Updates, to update them.`, { title: "openclient" });
    }, CHECK_AFTER_LOGIN));

  oc.settings = open;
  ext.ui.menu("openclient", () => open());
  ext.ui.command([":openclient", ":settings"], () => open());
  ext.ui.command(":store", () => open("store"));
  ext.on("extension-error", () => view?.parent && refreshInstalled());
  ext.on("extension-stopped", ({ id }) => {
    settingsWindows.get(id)?.close();
    settingsWindows.delete(id);
  });
})();
