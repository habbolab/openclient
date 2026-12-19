(() => {
  const MAX_ROWS = 5000;
  const MAX_HISTORY = 200;
  const MAX_REPEATERS = 50;
  const MIN_INTERVAL = 100;
  const MAX_INTERVAL = 24 * 60 * 60 * 1000;
  const DEFAULT_INTERVAL = 1000;
  const MAX_PER_SECOND = 20;
  const REDRAW_AFTER = 250;
  const FRAME_PARAMS = 1073774593;
  const DROPMENU_PARAMS = 177;
  const INSET_STYLE = 105;
  const SPAM = [
    ["off", "Spam: off", []],
    ["low", "Spam: low", ["Ping", "Pong", "LatencyPingRequest", "LatencyPingResponse"]],
    ["medium", "Spam: medium", ["Game2GetAccountGameStatus", "Game2AccountGameStatus", "FriendListUpdate", "ScrGetUserInfo", "ScrSendUserInfo", "WiredMovements"]],
    ["high", "Spam: high", ["Achievement", "UserTyping", "UserUpdate", "ItemUpdate", "CurrentTimingCode", "EventLog", "GetCurrentTimingCode", "ObjectsDataUpdate", "LatencyPingReport", "FriendNotification", "ConsoleMessageHistory", "GetNextTargetedOffer", "TargetedOfferNotFound", "VariableFxStatus"]],
  ];
  const spamOf = (level) => new Set(SPAM.slice(0, SPAM.findIndex(([id]) => id === level) + 1).flatMap(([, , names]) => names));
  const VIEWS = [["fields", "Fields"], ["structure", "Structure"], ["hex", "Hex"], ["expression", "Expression"]];
  const signature = (parts) => (parts ?? []).map(([kind]) => kind).join("");
  const repeatPlan = (every, times) => ({
    every: Math.min(MAX_INTERVAL, Math.max(MIN_INTERVAL, Number(every) || DEFAULT_INTERVAL)),
    times: Math.max(0, Number(times) || 0),
  });
  const perSecond = (items) => items.reduce((total, item) => total + 1000 / item.every, 0);
  const roomFor = (running, every) => perSecond(running) + 1000 / every <= MAX_PER_SECOND;
  if (typeof oc == "undefined") return void (globalThis.packetsWindow = { MAX_PER_SECOND, spamOf, signature, repeatPlan, perSecond, roomFor });

  const ext = oc.extension();
  const TYPES = oc.Packet.TYPES;
  const KINDS = Object.fromEntries(Object.entries(TYPES).map(([kind, type]) => [type, kind]));

  const log = [];
  const history = [];
  let sequence = 0;
  let nextKey = 0;
  let filtered = { key: "", rows: [] };
  const state = ext.state({ filter: "", incoming: true, outgoing: true, spam: "low", paused: false, picked: null, view: "fields", send: "", sendResult: null, confirmSend: null, confirmRepeat: null, repeat: "", every: 1000, times: 10, repeatStatus: "", version: 0 });

  const stamp = () => {
    const now = new Date();
    return `${now.toTimeString().slice(0, 8)}.${String(now.getMilliseconds()).padStart(3, "0")}`;
  };

  class Row {
    constructor(message) {
      this.seq = ++sequence;
      this.time = stamp();
      this.direction = message.direction;
      this.name = message.name;
      this.id = message.id;
      this.injected = message.injected;
      this.bytes = message.packet.bytes;
      this.parts = message.parts;
      this.fields = message.direction === "out" ? { ...message.values } : null;
      if (this.name === "SSOTicket") this.hideTicket();
    }
    hideTicket() {
      try {
        this.bytes = new oc.Packet(this.bytes.slice(), { id: this.id, name: this.name, direction: this.direction }).reset().replaceString("(hidden)").bytes;
      } catch {
        this.bytes = new Uint8Array();
      }
      this.parts = null;
      const hide = (value) => (typeof value == "string" ? "(hidden)" : Array.isArray(value) ? value.map(hide) : value);
      this.fields = Object.fromEntries(Object.entries(this.fields ?? {}).map(([key, value]) => [key, hide(value)]));
    }
    get values() {
      if (this._values === undefined) {
        try {
          this._values = ext.packets.plain(this.direction === "in" ? ext.packets.parse(this.name, this.bytes) : this.fields);
        } catch {
          this._values = null;
        }
      }
      return this._values;
    }
    get expression() {
      return (this._expression ??= new oc.Packet(this.bytes, { id: this.id, name: this.name, direction: this.direction }).toExpression(this.parts ?? undefined));
    }
  }
  const record = (message) => {
    if (state.paused) return;
    log.push(new Row(message));
    if (log.length > MAX_ROWS) log.splice(0, log.length - MAX_ROWS);
    redrawSoon();
  };
  ext.packets.intercept("*", "*", record);

  const shown = () => {
    const key = `${sequence}:${log.length}:${state.filter}:${state.incoming}:${state.outgoing}:${state.spam}`;
    if (filtered.key === key) return filtered.rows;
    const filter = state.filter.trim().toLowerCase();
    const spam = spamOf(state.spam);
    const rows = log.filter((row) =>
      (row.direction === "in" ? state.incoming : state.outgoing) &&
      !spam.has(row.name) &&
      (!filter || row.name.toLowerCase().includes(filter) || String(row.id) === filter));
    filtered = { key, rows };
    return rows;
  };

  const flatten = (value, path = "", out = []) => {
    if (value !== null && typeof value == "object") {
      const entries = Array.isArray(value) ? value.map((item, index) => [`[${index}]`, item]) : Object.entries(value).map(([key, item]) => [path ? `.${key}` : key, item]);
      if (!entries.length) out.push([path || "(empty)", Array.isArray(value) ? "[]" : "{}"]);
      for (const [key, item] of entries) flatten(item, `${path}${key}`, out);
    } else out.push([path || "value", value === null ? "null" : typeof value == "string" ? JSON.stringify(value) : String(value)]);
    return out;
  };

  const hexDump = (bytes) => {
    const lines = [];
    for (let at = 0; at < bytes.length; at += 8) {
      const slice = bytes.subarray(at, at + 8);
      const hex = oc.Packet.hex(slice, " ").padEnd(23, " ");
      const text = Array.from(slice, (b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join("");
      lines.push(`${at.toString(16).padStart(4, "0")}  ${hex}  ${text}`);
    }
    return lines.join("\n") || "(no bytes)";
  };

  const lastSeen = (direction, id) => {
    for (let at = log.length - 1; at >= 0; at--) if (log[at].direction === direction && log[at].id === id && log[at].parts) return signature(log[at].parts);
    if (direction !== "in") return "";
    const types = ext.packets.structure(ext.packets.name(id, "in"), "in")?.types ?? [];
    return signature(types.map((type) => [KINDS[type] ?? type]));
  };
  const validate = (text) => {
    if (!String(text).trim()) return { ok: false, empty: true, message: "Write a packet first." };
    let packet;
    try {
      packet = oc.Packet.parse(text);
    } catch (error) {
      return { ok: false, message: String(error.message ?? error) };
    }
    const direction = packet.direction;
    const other = direction === "in" ? "out" : "in";
    const where = direction === "in" ? "into the client" : "to the hotel";
    const id = packet.name ? ext.packets.id(packet.name, direction) : packet.id;
    const name = packet.name || ext.packets.name(packet.id, direction);
    if (id < 0 || !name) {
      const called = packet.name || packet.id;
      const known = packet.name ? ext.packets.id(packet.name, other) >= 0 : Boolean(ext.packets.name(packet.id, other));
      if (!known) return { ok: false, message: `There is no ${direction === "in" ? "incoming" : "outgoing"} message ${called}.` };
      const way = other === "in" ? "comes from the hotel" : "goes to the hotel";
      return { ok: false, message: `${called} only ${way}: write {${other}:${called}}` };
    }
    const typed = signature(packet.parts);
    const seen = lastSeen(direction, id);
    const differs = Boolean(seen) && seen !== typed;
    return { ok: true, packet, direction, id, name, differs, message: differs ? `${name} is usually ${seen || "empty"}, this is ${typed || "empty"}. Press again to send anyway.` : `${name} ${id}, ${where}` };
  };
  const approve = (text, confirmKey) => {
    const result = validate(text);
    if (!result.ok) return { message: result.message };
    if (result.differs && state[confirmKey] !== text) {
      state[confirmKey] = text;
      return { message: result.message };
    }
    state[confirmKey] = null;
    return { result };
  };
  const transmit = (direction, text) => (direction === "in" ? ext.packets.inject(text) : ext.packets.send(text));
  const deliver = () => {
    const { result, message } = approve(state.send, "confirmSend");
    if (!result) {
      state.sendResult = { ok: false, text: message };
      return;
    }
    const { packet, direction, name } = result;
    const done = transmit(direction, packet.toExpression(packet.parts));
    state.sendResult = { ok: done, text: done ? (direction === "in" ? `${name} injected into the client` : `${name} sent to the hotel`) : "Not delivered: is the client connected?" };
    history.unshift({ key: ++nextKey, time: stamp(), direction, name, ok: done, expression: state.send });
    if (history.length > MAX_HISTORY) history.length = MAX_HISTORY;
  };

  const repeaters = [];
  let chosenRepeater = null;
  const stopRepeater = (item, status = "Stopped") => {
    clearInterval(item.timer);
    item.timer = null;
    if (item.status === "Running") item.status = status;
    state.version++;
  };
  ext.own(() => repeaters.forEach((item) => stopRepeater(item)));
  const startRepeat = () => {
    const { result, message } = approve(state.repeat, "confirmRepeat");
    if (!result) {
      state.repeatStatus = message;
      return;
    }
    const { packet, direction, name } = result;
    const { every, times } = repeatPlan(state.every, state.times);
    if (!roomFor(repeaters.filter((item) => item.timer), every)) {
      state.repeatStatus = `Too fast: at most ${MAX_PER_SECOND} a second in total`;
      return;
    }
    const item = { key: ++nextKey, name, text: packet.toExpression(packet.parts), every, times, count: 0, status: "Running", timer: null };
    const run = () => {
      const done = transmit(direction, item.text);
      item.count += 1;
      if (!done) stopRepeater(item, "Not delivered");
      else if (item.times && item.count >= item.times) stopRepeater(item, "Done");
      state.version++;
    };
    repeaters.unshift(item);
    if (repeaters.length > MAX_REPEATERS) repeaters.splice(MAX_REPEATERS).forEach((old) => stopRepeater(old));
    state.repeatStatus = "";
    run();
    if (item.status === "Running") item.timer = setInterval(run, item.every);
  };

  const inspectRows = () => {
    const row = state.picked;
    if (!row) return [];
    if (state.view === "hex") return hexDump(row.bytes).split("\n").map((line, at) => ({ key: at, a: line.slice(0, 4), b: line.slice(6) }));
    if (state.view === "structure") return (row.parts ?? []).map(([kind, value], at) => ({ key: at, a: `${at}  ${TYPES[kind] ?? kind}`, b: kind === "s" ? JSON.stringify(value) : kind === "x" ? oc.Packet.hex(value, " ") : String(value) }));
    if (state.view === "expression") return (row.expression.match(/.{1,40}/g) ?? [""]).map((part, at) => ({ key: at, a: at ? "" : "expression", b: part }));
    return flatten(row.values ?? {}).map(([field, value], at) => ({ key: at, a: field, b: value }));
  };

  const { node, variable, background, container, label, picture, action: button, field, card, well, banner, sidebar, checkbox } = ext.ui.xml;
  const W = 860;
  const H = 600;
  const NAV = { x: 8, y: 98, w: 150, h: 456 };
  const PAGE = { x: 166, y: 98, w: 686, h: 456 };
  const SECTIONS = [["log", "Log"], ["send", "Send"], ["repeat", "Repeater"]];
  let section = "log";
  let view = null;
  let logTable = null;
  let inspectTable = null;
  let sendTable = null;
  let repeatTable = null;
  let pending = false;

  const LOG_W = 420;
  const layout = () =>
    `<?xml version="1.0" encoding="UTF-8"?><layout name="packets" width="${W}" height="${H}" version="0.1"><window>${node(
      "frame", { x: 60, y: 30, width: W, height: H, params: FRAME_PARAMS, style: 3, name: "packets_frame", caption: "Packets", color: "0xff418db0" },
      banner(W) +
      sidebar(NAV.x, NAV.y, NAV.w, NAV.h, SECTIONS,
        background(8, NAV.h - 56, NAV.w - 16, 1, "ffb4b4ae") +
        label(10, NAV.h - 46, NAV.w - 20, 17, "Ctrl+Shift+P", "", { tint: "666666", style: "u_bold" }) +
        label(10, NAV.h - 28, NAV.w - 20, 17, "or :packets in a room", "", { tint: "888888" })) +
      container(PAGE.x, PAGE.y, PAGE.w, PAGE.h, "pages",
        container(0, 0, PAGE.w, PAGE.h, "page_log",
          field(0, 0, 228, "log_filter", "Filter by name or id") +
          checkbox(240, 2, "log_in", "Incoming", 60) +
          checkbox(330, 2, "log_out", "Outgoing", 62) +
          node("dropmenu", { x: LOG_W + 8, y: 0, width: PAGE.w - LOG_W - 152, height: 24, params: DROPMENU_PARAMS, style: 3, name: "log_spam" }) +
          button(PAGE.w - 136, 0, 64, "log_pause", "Pause", "", 24) +
          button(PAGE.w - 64, 0, 64, "log_clear", "Clear", "", 24) +
          well(0, 32, LOG_W, PAGE.h - 32, "log_well", container(4, 4, LOG_W - 8, PAGE.h - 40, "log_table")) +
          card(LOG_W + 8, 32, PAGE.w - LOG_W - 8, PAGE.h - 32, "inspect",
            label(10, 8, PAGE.w - LOG_W - 30, 20, "Pick a packet", "inspect_name", { tint: "222222", style: "u_bold", size: 14 }) +
            label(10, 30, PAGE.w - LOG_W - 30, 17, "", "inspect_meta", { tint: "888888" }) +
            node("dropmenu", { x: 10, y: 54, width: PAGE.w - LOG_W - 30, height: 24, params: DROPMENU_PARAMS, style: 3, name: "inspect_view" }) +
            container(10, 86, PAGE.w - LOG_W - 30, PAGE.h - 32 - 132, "inspect_table") +
            button(10, PAGE.h - 32 - 36, 70, "inspect_copy", "Copy") +
            button(86, PAGE.h - 32 - 36, 92, "inspect_send", "Send again") +
            button(184, PAGE.h - 32 - 36, 70, "inspect_repeat", "Repeat"))) +
        container(0, 0, PAGE.w, PAGE.h, "page_send",
          node("border", { x: 0, y: 0, width: PAGE.w, height: 150, params: 16, style: INSET_STYLE },
            label(8, 6, PAGE.w - 16, 17, "{out:MoveAvatar}{i:3}{i:5}", "send_text_hint", { tint: "aaaaaa" }) +
            node("input", { x: 8, y: 6, width: PAGE.w - 16, height: 138, params: 1, style: 3, name: "send_text", caption: "" }, "",
              variable("text_color", "0x333333", "hex") + variable("multiline", "true", "Boolean") + variable("word_wrap", "true", "Boolean"))) +
          button(0, 156, 150, "send_go", "Send", "green", 28) +
          label(162, 162, PAGE.w - 162, 17, "", "send_result", { style: "u_bold" }) +
          well(0, 192, PAGE.w, PAGE.h - 192, "send_well", container(4, 4, PAGE.w - 8, PAGE.h - 200, "send_table")), "", { visible: "false" }) +
        container(0, 0, PAGE.w, PAGE.h, "page_repeat",
          node("border", { x: 0, y: 0, width: PAGE.w, height: 110, params: 16, style: INSET_STYLE },
            label(8, 6, PAGE.w - 16, 17, "{out:AvatarExpression}{i:1}", "repeat_text_hint", { tint: "aaaaaa" }) +
            node("input", { x: 8, y: 6, width: PAGE.w - 16, height: 98, params: 1, style: 3, name: "repeat_text", caption: "" }, "",
              variable("text_color", "0x333333", "hex") + variable("multiline", "true", "Boolean") + variable("word_wrap", "true", "Boolean"))) +
          label(0, 122, 70, 17, "Every ms", "", { tint: "555555" }) +
          field(66, 118, 80, "repeat_every") +
          label(160, 122, 46, 17, "Times", "", { tint: "555555" }) +
          field(204, 118, 70, "repeat_times") +
          button(PAGE.w - 312, 116, 100, "repeat_start", "Start", "green", 28) +
          button(PAGE.w - 206, 116, 100, "repeat_stop", "Stop", "red", 28) +
          button(PAGE.w - 100, 116, 100, "repeat_stop_all", "Stop all", "", 28) +
          label(0, 152, PAGE.w, 17, "", "repeat_status", { tint: "333333", style: "u_bold" }) +
          well(0, 176, PAGE.w, PAGE.h - 176, "repeat_well", container(4, 4, PAGE.w - 8, PAGE.h - 184, "repeat_table")), "", { visible: "false" })))}</window></layout>`;

  const { find, setText, show, tint, onClick, on, valueOf, fill, check: setChecked } = ext.ui.controls(() => view);
  const rows = (list, cells) => list.map((item) => new ext.ui.Row(item, (column) => cells(item, column)));

  const headings = {
    log: () => ["Packets", `${shown().length} of ${log.length}${state.paused ? ", paused" : ""}`],
    send: () => ["Send", "Write a packet as an expression: {out:…} goes to the hotel, {in:…} into the client."],
    repeat: () => ["Repeater", "Send a packet again and again, several at once."],
  };

  const renderHeader = () => {
    const [title, text] = headings[section]();
    setText("head_title", title);
    setText("head_text", text);
    const heading = find("head_title");
    if (heading) heading.y = text ? 14 : 28;
  };

  let shownFor = "";
  const renderLog = () => {
    if (!logTable) return;
    const list = shown();
    const items = logTable.tableItems;
    const follow = !items || items.scrollV == null || items.scrollV >= 0.98 || logTable.rowCount === 0;
    const filterKey = `${state.filter}:${state.incoming}:${state.outgoing}:${state.spam}`;
    const refiltered = filterKey !== shownFor;
    shownFor = filterKey;
    logTable.setObjects(rows(list.map((row) => Object.assign(row, { key: row.seq })), (row, column) => ({
      time: row.time.slice(0, 8),
      dir: row.direction === "in" ? "IN" : "OUT",
      name: row.injected ? `${row.name}  (injected)` : row.name,
      size: row.bytes.length,
    })[column]), refiltered);
    if (follow && logTable.tableItems) logTable.tableItems.scrollV = 1;
    setText("log_pause", state.paused ? "Resume" : "Pause");
  };

  const renderInspect = () => {
    const row = state.picked;
    setText("inspect_name", row ? row.name || `Message ${row.id}` : "Pick a packet");
    setText("inspect_meta", row ? `${row.direction === "in" ? "From the hotel" : "To the hotel"}, id ${row.id}, ${row.bytes.length} bytes${row.injected ? ", injected" : ""}` : "");
    for (const name of ["inspect_copy", "inspect_send", "inspect_repeat", "inspect_view", "inspect_table"]) show(name, Boolean(row));
    inspectTable?.setObjects(rows(inspectRows().map((line) => ({ ...line, key: `${row?.seq}:${state.view}:${line.key}` })), (line, column) => line[column]));
  };

  const renderSend = () => {
    sendTable?.setObjects(rows(history, (item, column) => ({ time: item.time.slice(0, 8), dir: item.direction === "in" ? "IN" : "OUT", name: item.name, result: item.ok ? "Done" : "Failed" })[column]));
    const live = validate(state.send);
    const result = state.sendResult ?? (live.empty ? null : { ok: live.ok && !live.differs, text: live.message, hint: true });
    setText("send_result", result?.text ?? "");
    if (result) tint("send_result", result.hint ? (live.ok ? (live.differs ? "c27c0e" : "377998") : "c0392b") : result.ok ? "3f9b4c" : "c0392b");
    const go = find("send_go");
    if (go) {
      go.caption = live.ok && live.direction === "in" ? "Inject" : "Send";
      go.color = live.ok ? (live.direction === "in" ? 0x2f7fb0 : 0x01a101) : 0x9a9a9a;
    }
  };

  const renderRepeat = () => {
    const list = repeaters.map((item) => ({ ...item, key: `${item.key} ${item.count} ${item.status}`, source: item }));
    const cells = (item) => ({ name: item.name, every: `${item.every} ms`, sent: item.times ? `${item.count} of ${item.times}` : String(item.count), status: item.status });
    repeatTable?.setObjects(rows(list, (item, column) => cells(item)[column]));
    const running = repeaters.filter((item) => item.timer).length;
    setText("repeat_status", state.repeatStatus || (running ? `${running} running` : "Nothing running"));
  };

  const render = () => {
    if (!view) return;
    for (const [id] of SECTIONS) {
      show(`page_${id}`, section === id);
      show(`nav_${id}_on`, section === id);
      tint(`nav_${id}_title`, section === id ? "ffffff" : "666666");
    }
    renderHeader();
    if (section === "log") {
      renderLog();
      renderInspect();
    }
    if (section === "send") renderSend();
    if (section === "repeat") renderRepeat();
  };
  const redrawSoon = () => {
    if (pending || !view?.parent) return;
    pending = true;
    ext.setTimeout(() => {
      pending = false;
      if (section === "log") {
        renderHeader();
        renderLog();
      }
    }, REDRAW_AFTER);
  };

  const go = (next) => {
    section = next;
    render();
  };
  const use = (row, next) => {
    if (!row) return;
    state.send = row.expression;
    state.repeat = row.expression;
    fill("send_text", row.expression);
    fill("repeat_text", row.expression);
    go(next);
  };

  const wire = () => {
    for (const [id] of SECTIONS) {
      onClick(`nav_${id}`, () => go(id));
      const icon = find(`nav_${id}_icon`);
      if (icon) ext.ui.bitmap(ext.images[`nav/${id}.png`]).then((bitmap) => (icon.bitmap = bitmap), () => {});
    }
    const head = find("head_icon");
    if (head) ext.ui.bitmap(ext.images["icon.png"]).then((bitmap) => (head.bitmap = bitmap), () => {});
    const table = (name, columns, selectable) => ext.ui.tableView(find(name), columns, selectable);
    logTable = table("log_table", [["time", "Time", 0.18], ["dir", "", 0.1, "center"], ["name", "Packet", 0.56], ["size", "Bytes", 0.16, "center"]], true);
    logTable.onRowSelectedCallback = (row) => {
      if (!row) return;
      state.picked = row.data;
      renderInspect();
    };
    inspectTable = table("inspect_table", [["a", "Field", 0.45], ["b", "Value", 0.55]], false);
    sendTable = table("send_table", [["time", "Time", 0.15], ["dir", "", 0.1, "center"], ["name", "Packet", 0.6], ["result", "Result", 0.15, "center"]], true);
    sendTable.onRowSelectedCallback = (row) => row && fill("send_text", row.data.expression);
    repeatTable = table("repeat_table", [["name", "Packet", 0.46], ["every", "Every", 0.16, "center"], ["sent", "Sent", 0.16, "center"], ["status", "Status", 0.22, "center"]], true);
    repeatTable.onRowSelectedCallback = (row) => {
      chosenRepeater = row?.data.source ?? null;
      if (!chosenRepeater) return;
      state.repeat = chosenRepeater.text;
      fill("repeat_text", chosenRepeater.text);
    };
    const menu = find("inspect_view");
    menu?.populate(VIEWS.map(([, caption]) => caption));
    if (menu) menu.selection = 0;
    on("inspect_view", "WINDOW_EVENT_SELECTED", () => {
      state.view = VIEWS[menu.selection]?.[0] ?? "fields";
      renderInspect();
    });
    setChecked("log_in", state.incoming);
    setChecked("log_out", state.outgoing);
    const spam = find("log_spam");
    spam?.populate(SPAM.map(([, caption]) => caption));
    if (spam) spam.selection = Math.max(0, SPAM.findIndex(([id]) => id === state.spam));
    on("log_spam", "WINDOW_EVENT_SELECTED", () => {
      state.spam = SPAM[spam.selection]?.[0] ?? "off";
      render();
    });
    for (const [name, key] of [["log_in", "incoming"], ["log_out", "outgoing"]]) {
      on(name, "WINDOW_EVENT_SELECTED", () => {
        state[key] = true;
        render();
      });
      on(name, "WINDOW_EVENT_UNSELECTED", () => {
        state[key] = false;
        render();
      });
      onClick(`${name}_label`, () => setChecked(name, !find(name)?.isSelected));
    }
    on("log_filter", "WINDOW_EVENT_CHANGE", () => {
      state.filter = valueOf("log_filter");
      show("log_filter_hint", !state.filter);
      render();
    });
    onClick("log_pause", () => {
      state.paused = !state.paused;
      render();
    });
    onClick("log_clear", () => {
      log.length = 0;
      state.picked = null;
      render();
    });
    onClick("inspect_copy", () => {
      const row = state.picked;
      if (row) navigator.clipboard?.writeText(state.view === "fields" ? JSON.stringify(row.values, null, 1) : state.view === "hex" ? hexDump(row.bytes) : row.expression).catch(() => {});
    });
    onClick("inspect_send", () => use(state.picked, "send"));
    onClick("inspect_repeat", () => use(state.picked, "repeat"));
    on("send_text", "WINDOW_EVENT_CHANGE", () => {
      state.send = valueOf("send_text");
      state.sendResult = null;
      state.confirmSend = null;
      show("send_text_hint", !state.send);
      renderSend();
    });
    onClick("send_go", () => {
      deliver();
      renderSend();
    });
    on("repeat_text", "WINDOW_EVENT_CHANGE", () => {
      state.repeat = valueOf("repeat_text");
      show("repeat_text_hint", !state.repeat);
    });
    on("repeat_every", "WINDOW_EVENT_CHANGE", () => (state.every = Number(valueOf("repeat_every")) || DEFAULT_INTERVAL));
    on("repeat_times", "WINDOW_EVENT_CHANGE", () => (state.times = Number(valueOf("repeat_times")) || 0));
    fill("repeat_every", state.every);
    fill("repeat_times", state.times);
    onClick("repeat_start", () => startRepeat());
    onClick("repeat_stop", () => {
      if (!chosenRepeater?.timer) return (state.repeatStatus = "Pick a running repeater first.");
      state.repeatStatus = "";
      stopRepeater(chosenRepeater);
    });
    onClick("repeat_stop_all", () => {
      state.repeatStatus = "";
      repeaters.forEach((item) => stopRepeater(item));
    });
    state.watch(() => view?.parent && (section === "repeat" ? renderRepeat() : null));
    onClick("header_button_close", () => view?.parent?.removeChild(view));
  };

  const open = () => {
    if (!view) {
      view = ext.ui.build(layout());
      wire();
    }
    if (!view.parent) ext.ui.desktop()?.addChild(view);
    view.activate?.();
    render();
  };
  const toggle = () => (view?.parent ? view.parent.removeChild(view) : open());
  ext.own(() => {
    view?.dispose?.();
    view = null;
  });

  ext.ui.command([":packets", ":packet"], open);
  ext.ui.shortcut("Ctrl+Shift+P", toggle);
  ext.ui.menu("Packets", open);
  oc.packetLog = { open };
})();
