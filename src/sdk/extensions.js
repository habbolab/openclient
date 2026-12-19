(() => {
  const STORE = "https://habbolab.github.io/extensions/index.json";
  const SETTINGS = "openclient.settings";
  const DISABLED = "openclient.disabled";
  const ID = /^[a-z0-9][a-z0-9_.-]{0,63}$/i;
  const MAX_SIZE = 4 * 1024 * 1024;
  const { read, write, contexts, emit } = oc.sdk;
  const running = new Map();
  const watchers = new Map();
  const failures = new Map();
  const RELOAD_EVERY = 1000;
  const RELOADED_TOAST = 2000;

  const settings = () => read(SETTINGS, {});
  const setSetting = (key, value) => write(SETTINGS, { ...settings(), [key]: value || undefined });
  const storeAddress = () => settings().store ?? oc.release.config?.store ?? STORE;
  const disabled = () => {
    const list = read(DISABLED, []);
    return Array.isArray(list) ? list : [];
  };
  const clientDay = /\.(\d{4}\.\d{2}\.\d{2})\./.exec(oc.release.name ?? "")?.[1] ?? "";
  const needs = (client) => {
    const day = /^>=\s*(\d{4}\.\d{2}\.\d{2})$/.exec(String(client ?? "").trim())?.[1] ?? "";
    return clientDay && day > clientDay ? day : "";
  };
  const fits = (item) => {
    if (needs(item.client)) throw new Error(`needs openclient ${needs(item.client)} or newer`);
  };
  const setDisabled = (id, off) => write(DISABLED, [...disabled().filter((item) => item !== id), ...(off ? [id] : [])]);

  const database = () =>
    new Promise((done, failed) => {
      const request = indexedDB.open("openclient", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("extensions", { keyPath: "id" });
      request.onsuccess = () => done(request.result);
      request.onerror = () => failed(request.error);
    });
  const transact = async (mode, work) => {
    const db = await database();
    return new Promise((done, failed) => {
      const transaction = db.transaction("extensions", mode);
      const request = work(transaction.objectStore("extensions"));
      transaction.oncomplete = () => {
        db.close();
        done(request?.result);
      };
      transaction.onerror = () => {
        db.close();
        failed(transaction.error);
      };
    });
  };
  const library = {
    all: () => transact("readonly", (store) => store.getAll()).catch(() => []),
    put: (record) => transact("readwrite", (store) => store.put(record)),
    remove: (id) => transact("readwrite", (store) => store.delete(id)),
  };

  const get = async (address, as = "text") => {
    const response = await fetch(address, { cache: "no-store" });
    if (!response.ok) throw new Error(`${address}: HTTP ${response.status}`);
    return as == "json" ? response.json() : response.text();
  };

  const github = (source) => {
    const short = /^github:([\w.-]+)\/([\w.-]+)(\/[^@]*)?(?:@(.+))?$/.exec(source);
    if (short) return { owner: short[1], repo: short[2], path: (short[3] ?? "").replace(/^\/|\/$/g, ""), ref: short[4] ?? "" };
    const page = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/(?:tree|blob)\/([^/]+)(\/.*)?)?\/?$/.exec(source);
    if (page) return { owner: page[1], repo: page[2], path: (page[4] ?? "").replace(/^\/|\/$|\/?extension\.json$/g, ""), ref: page[3] ?? "" };
    return null;
  };

  const latestCommit = async ({ owner, repo, ref }) => {
    const found = await get(`https://api.github.com/repos/${owner}/${repo}/commits/${ref || "HEAD"}`, "json");
    return found.sha;
  };

  const locate = async (source, commit) => {
    const repo = github(source);
    if (repo) {
      const sha = commit ?? (await latestCommit(repo));
      const path = repo.path ? `${repo.path}/` : "";
      return { base: `https://raw.githubusercontent.com/${repo.owner}/${repo.repo}/${sha}/${path}`, commit: sha, home: `https://github.com/${repo.owner}/${repo.repo}` };
    }
    let address;
    try {
      address = new URL(source);
    } catch {
      throw new Error("this is not an address");
    }
    if (address.protocol !== "https:" && !/^(localhost|127\.0\.0\.1)$/.test(address.hostname)) throw new Error("an extension comes from an https address");
    let base = address.href.split(/[?#]/)[0];
    if (base.endsWith("extension.json")) base = base.slice(0, -"extension.json".length);
    else if (!base.endsWith("/")) base += "/";
    return { base, commit: null, home: address.origin };
  };

  const MAX_README = 64 * 1024;
  const MAX_LAYOUT = 256 * 1024;
  const blobUrl = (blob, limit = 256 * 1024) => {
    if (blob.size > limit) return Promise.reject(new Error("the picture is too big"));
    return new Promise((done, failed) => {
      const reader = new FileReader();
      reader.onload = () => done(String(reader.result));
      reader.onerror = () => failed(reader.error);
      reader.readAsDataURL(blob);
    });
  };
  const dataUrl = async (address) => {
    const response = await fetch(address);
    if (!response.ok) throw new Error(`${address}: HTTP ${response.status}`);
    return blobUrl(await response.blob());
  };
  const MAX_LISTED = 32;
  const MAX_SCREENSHOTS = 3;
  const PATH = /^[\w.-]+(\/[\w.-]+)*$/;
  const isPath = (value) => typeof value == "string" && PATH.test(value) && !value.includes("..");
  const fileName = (value, fallback) => (isPath(value) ? value : fallback);
  const names = (list, limit = MAX_LISTED) =>
    (Array.isArray(list) ? list : [])
      .slice(0, limit)
      .map((file) => fileName(String(file), ""))
      .filter(Boolean);
  const readmeOf = async (base, name) => {
    const text = await get(within(fileName(name, "README.md"), base)).catch(() => "");
    return text.slice(0, MAX_README);
  };
  const layoutsOf = async (list, read) => {
    const entries = await Promise.all(
      names(list).map(async (file) => {
        const text = await read(file).catch(() => "");
        return [file, typeof text == "string" && text.length <= MAX_LAYOUT ? text : ""];
      }),
    );
    return Object.fromEntries(entries.filter(([, text]) => text));
  };
  const looks = (manifest) => ({
    color: /^#[0-9a-f]{6}$/i.test(String(manifest.color ?? "")) ? String(manifest.color) : "",
    homepage: /^https:\/\//.test(String(manifest.homepage ?? "")) ? String(manifest.homepage) : "",
  });

  const within = (file, base) => {
    const address = isPath(file) ? new URL(file, base).href : "";
    if (!address.startsWith(base)) throw new Error(`${file} is outside the extension`);
    return address;
  };
  const remote = (base) => ({
    text: async (file) => get(within(file, base)),
    picture: async (file) => dataUrl(within(file, base)),
    link: async (file) => within(file, base),
  });

  const describe = async (files, where, id) => {
    const manifest = JSON.parse(await files.text("extension.json"));
    const order = Array.isArray(manifest.files) ? manifest.files.filter((file) => isPath(file) && file.endsWith(".js")) : [];
    if (!order.length) throw new Error("extension.json lists no scripts");
    let size = 0;
    const scripts = {};
    for (const file of order) {
      scripts[file] = await files.text(file);
      size += scripts[file].length;
      if (size > MAX_SIZE) throw new Error("the extension is too big");
    }
    const name = String(manifest.name ?? id ?? where.base.split("/").filter(Boolean).at(-1));
    const key = String(id ?? manifest.id ?? name).toLowerCase().replace(/[^a-z0-9_.-]+/g, "-").replace(/^[-._]+|-+$/g, "").slice(0, 64);
    if (!ID.test(key)) throw new Error("the extension has no usable name");
    return {
      id: key,
      name,
      description: String(manifest.description ?? ""),
      author: String(manifest.author ?? ""),
      version: String(manifest.version ?? ""),
      client: String(manifest.client ?? ""),
      uses: Array.isArray(manifest.uses) ? manifest.uses.map(String) : [],
      settings: Array.isArray(manifest.settings) ? manifest.settings : [],
      ...looks(manifest),
      icon: manifest.icon ? await files.picture(fileName(manifest.icon, "")).catch(() => "") : "",
      images: Object.fromEntries(await Promise.all(names(manifest.images).map(async (file) => [file, await files.picture(file).catch(() => "")]))),
      screenshots: (await Promise.all(names(manifest.screenshots, MAX_SCREENSHOTS).map((file) => files.link(file).catch(() => "")))).filter(Boolean),
      layouts: await layoutsOf(manifest.layouts, files.text),
      readme: (await files.text(fileName(manifest.readme, "README.md")).catch(() => "")).slice(0, MAX_README),
      source: where.source,
      home: where.home,
      base: where.base,
      commit: where.commit,
      order,
      files: scripts,
    };
  };

  const resolve = async (source, { commit, id } = {}) => {
    const where = await locate(String(source).trim(), commit);
    return describe(remote(where.base), { ...where, source: String(source).trim() }, id);
  };

  const MAX_UPLOAD = 16 * 1024 * 1024;
  const unpacker = () => {
    try {
      return new DecompressionStream("deflate-raw");
    } catch {
      throw new Error("this browser can not unpack zip files; pick the extension's files instead");
    }
  };
  const inflate = (packed, room) => {
    let size = 0;
    const limit = new TransformStream({
      transform(chunk, stream) {
        size += chunk.length;
        if (size > room) stream.error(new Error("the zip file unpacks too big"));
        else stream.enqueue(chunk);
      },
    });
    return new Response(packed.stream().pipeThrough(unpacker()).pipeThrough(limit)).blob();
  };
  const unzip = async (blob) => {
    if (blob.size > MAX_UPLOAD) throw new Error("the zip file is too big");
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const view = new DataView(bytes.buffer);
    let end = bytes.length - 22;
    while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
    if (end < 0) throw new Error("this is not a zip file");
    const files = new Map();
    let at = view.getUint32(end + 16, true);
    let total = 0;
    let unpacked = 0;
    for (let count = view.getUint16(end + 10, true); count > 0; count--) {
      if (view.getUint32(at, true) !== 0x02014b50) throw new Error("the zip file is damaged");
      const method = view.getUint16(at + 10, true);
      const size = view.getUint32(at + 20, true);
      const length = view.getUint16(at + 28, true);
      const local = view.getUint32(at + 42, true);
      const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + length));
      total += view.getUint32(at + 24, true);
      if (total > MAX_UPLOAD) throw new Error("the zip file unpacks too big");
      at += 46 + length + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
      if (name.endsWith("/") || name.startsWith("__MACOSX/")) continue;
      const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
      const packed = new Blob([bytes.subarray(start, start + size)]);
      if (method !== 0 && method !== 8) throw new Error(`${name} is packed in a way openclient can not read`);
      const content = method === 0 ? packed : await inflate(packed, MAX_UPLOAD - unpacked);
      unpacked += content.size;
      files.set(name, content);
    }
    return files;
  };

  const resolveFiles = async (picked) => {
    const list = [...picked];
    if (!list.length) throw new Error("no files picked");
    let files = new Map(list.map((file) => [file.name, file]));
    const name = list.length === 1 ? list[0].name : "files";
    if (list.length === 1 && /\.zip$/i.test(name)) files = await unzip(list[0]);
    else if (list.length === 1 && /\.js$/i.test(name)) {
      const script = name.replace(/[^\w.-]+/g, "-");
      files = new Map([[script, list[0]], ["extension.json", new Blob([JSON.stringify({ name: name.slice(0, -3), files: [script] })])]]);
    }
    const manifest = [...files.keys()].filter((path) => path.split("/").pop() === "extension.json").sort((a, b) => a.length - b.length)[0];
    if (!manifest) throw new Error("there is no extension.json in it");
    const root = manifest.slice(0, -"extension.json".length);
    const take = (file) => {
      const found = files.get(root + file);
      if (!found) throw new Error(`${file} is missing`);
      return found;
    };
    const image = (file) => new Blob([take(file)], { type: `image/${{ jpg: "jpeg", svg: "svg+xml" }[file.split(".").pop()] ?? file.split(".").pop()}` });
    const reader = {
      text: async (file) => take(file).text(),
      picture: async (file) => blobUrl(image(file)),
      link: async (file) => blobUrl(image(file), 1024 * 1024),
    };
    return describe(reader, { base: `file:///${name}/${root}`, commit: null, home: "", source: `file:${name}` });
  };

  const folderLayouts = new Map();
  const builtIn = () => {
    const off = disabled();
    return Object.entries(oc.release.config?.extensions ?? {}).map(([id, meta]) => {
      const base = new URL(`extensions/${id}/`, new URL("./", oc.release.script)).href;
      return {
        id,
        name: meta.name ?? id,
        description: meta.description ?? "",
        author: meta.author ?? "",
        version: meta.version ?? "",
        files: meta.files ?? [],
        uses: meta.uses ?? [],
        settings: meta.settings ?? [],
        ...looks(meta),
        icon: typeof meta.icon == "string" && meta.icon.startsWith("data:image/") ? meta.icon : meta.icon ? new URL(fileName(meta.icon, ""), base).href : "",
        images: meta.images && typeof meta.images == "object" && !Array.isArray(meta.images) ? meta.images : {},
        layouts: folderLayouts.get(id) ?? (meta.layouts && typeof meta.layouts == "object" && !Array.isArray(meta.layouts) ? meta.layouts : {}),
        layoutFiles: Array.isArray(meta.layouts) ? meta.layouts : [],
        readme: typeof meta.readme == "string" && !/^[\w./-]+\.md$/.test(meta.readme) ? meta.readme : "",
        base,
        builtIn: true,
        core: id === "settings",
        enabled: id === "settings" || !off.includes(id),
      };
    });
  };
  const info = (id) => {
    const found = builtIn().find((item) => item.id === id);
    if (found) return { name: found.name, description: found.description, version: found.version, author: found.author, settings: found.settings, images: found.images, layouts: found.layouts };
    return running.get(id)?.info ?? {};
  };

  const run = async (id, scripts, base, meta) => {
    failures.delete(id);
    running.set(id, { info: meta, base });
    for (const script of scripts) await oc.script(script.address, { ocId: id, ocBase: base }).finally(() => script.done?.());
    emit("extension-started", { id });
  };
  const runFolder = async (item) => {
    const base = new URL(`extensions/${item.id}/`, new URL("./", oc.release.script)).href;
    if (item.layoutFiles?.length && !folderLayouts.has(item.id)) {
      folderLayouts.set(item.id, await layoutsOf(item.layoutFiles, (file) => get(new URL(file, base).href)));
      item = { ...item, layouts: folderLayouts.get(item.id) };
    }
    return run(item.id, item.files.map((file) => ({ address: new URL(file, base).href })), base, item);
  };
  const runRecord = (record) => {
    fits(record);
    return run(record.id, (record.order ?? []).map((file) => {
      const address = URL.createObjectURL(new Blob([`(function () {\n${record.files?.[file] ?? ""}\n}).call(globalThis);\n//# sourceURL=${record.base}${file}\n`], { type: "text/javascript" }));
      return { address, done: () => URL.revokeObjectURL(address) };
    }), record.base, record);
  };
  const stop = (id) => {
    const context = contexts.get(id);
    const live = !running.has(id) || Boolean(context);
    context?.dispose();
    contexts.delete(id);
    running.delete(id);
    failures.delete(id);
    watchers.get(id)?.();
    watchers.delete(id);
    return live;
  };
  const safely = async (id, work) => {
    try {
      await work();
    } catch (error) {
      console.error(`oc: extension ${id} failed to start`, error);
      const context = oc.extension(id);
      context.fail(error, "starting");
      stop(id);
      failures.set(id, context.errors);
    }
  };

  const isLocal = (base) => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(base ?? "");
  const same = (a, b) => JSON.stringify(a ?? {}) === JSON.stringify(b ?? {});
  const edited = (fresh, record) => !same(fresh.files, record.files) || !same(fresh.order, record.order) || !same(fresh.layouts, record.layouts);
  const hotReload = (record) => {
    if (!isLocal(record.base) || watchers.has(record.id)) return;
    let busy = false;
    const timer = setInterval(async () => {
      if (busy) return;
      busy = true;
      try {
        const fresh = await resolve(record.source, { id: record.id });
        if (watchers.get(record.id) !== stopWatching) return;
        if (edited(fresh, record)) {
          Object.assign(record, fresh);
          await library.put({ ...record });
          stop(record.id);
          await safely(record.id, () => runRecord(record));
          hotReload(record);
          oc.sdk.global.ui.toast(`${record.name} reloaded`, { title: "openclient", duration: RELOADED_TOAST });
        }
      } catch {
      } finally {
        busy = false;
      }
    }, RELOAD_EVERY);
    const stopWatching = () => clearInterval(timer);
    watchers.set(record.id, stopWatching);
  };

  const install = async (source, options = {}) => {
    const record = typeof source == "string" ? await resolve(source, options) : await resolveFiles(source);
    if (builtIn().some((item) => item.id === record.id)) throw new Error(`${record.id} is already part of this client`);
    fits(record);
    const before = (await library.all()).find((item) => item.id === record.id);
    const saved = { ...record, store: options.store ?? before?.store ?? null, enabled: before?.enabled ?? true, installed: new Date().toISOString(), ...(options.temporary ? { temporary: true } : {}) };
    await library.put(saved);
    stop(record.id);
    if (saved.enabled) {
      await safely(record.id, () => runRecord(saved));
      hotReload(saved);
    }
    return saved;
  };

  const store = async () => {
    const address = storeAddress();
    const index = await get(address, "json");
    const list = Array.isArray(index.extensions) ? index.extensions : [];
    return list
      .filter((item) => item && ID.test(String(item.id ?? "")) && typeof item.source == "string")
      .map((item) => ({
        id: String(item.id).toLowerCase(),
        name: String(item.name ?? item.id),
        description: String(item.description ?? ""),
        author: String(item.author ?? ""),
        version: String(item.version ?? ""),
        client: String(item.client ?? ""),
        needs: needs(item.client),
        source: github(item.source) || /^https?:/.test(item.source) ? item.source : new URL(item.source, address).href,
        commit: typeof item.commit == "string" ? item.commit : undefined,
        reviewed: item.reviewed === true,
        uses: Array.isArray(item.uses) ? item.uses.map(String) : [],
        ...looks(item),
        icon: typeof item.icon == "string" && item.icon ? new URL(item.icon, address).href : "",
        screenshots: (Array.isArray(item.screenshots) ? item.screenshots : []).slice(0, 3).map((file) => new URL(String(file), address).href),
      }));
  };

  const find = async (id) => {
    const folder = builtIn().find((item) => item.id === id) ?? null;
    return { folder, record: folder ? null : (await library.all()).find((item) => item.id === id) ?? null };
  };

  const update = async (record, listed) => {
    if (record.store && listed) {
      const fresh = listed.find((item) => item.id === record.id);
      if (!fresh || fresh.needs) return null;
      return fresh.commit ? (fresh.commit !== record.commit ? fresh : null) : fresh.version && fresh.version !== record.version ? fresh : null;
    }
    const repo = github(record.source);
    if (!repo) return null;
    const sha = await latestCommit(repo);
    return sha && sha !== record.commit ? { ...record, commit: sha } : null;
  };

  oc.extensions = {
    list: async () => {
      const saved = (await library.all()).map((item) => ({ ...item, files: undefined, layouts: undefined, dev: isLocal(item.base) }));
      return [...builtIn(), ...saved].map((item) => ({
        ...item,
        running: running.has(item.id),
        errors: contexts.get(item.id)?.errors ?? failures.get(item.id) ?? [],
        live: contexts.has(item.id),
        opens: oc.sdk.menu.has(item.id),
      }));
    },
    open: (id) => oc.sdk.menu.open(id),
    info,
    readme: async (item) => {
      if (item.readme) return item.readme;
      if (item.base) return readmeOf(item.base);
      if (typeof item.source != "string") return "";
      const where = await locate(item.source, item.commit).catch(() => null);
      return where ? readmeOf(where.base) : "";
    },
    resolve,
    resolveFiles,
    install,
    store,
    update,
    remove: async (id) => {
      const live = stop(id);
      await library.remove(id);
      return { live };
    },
    enable: async (id, on) => {
      const { folder, record } = await find(id);
      if (folder?.core) return { live: true };
      const fresh = record && { ...record, enabled: Boolean(on) };
      if (folder) setDisabled(id, !on);
      else if (fresh) await library.put(fresh);
      else return { live: true };
      if (!on) return { live: stop(id) };
      if (running.has(id)) return { live: true };
      await safely(id, () => (folder ? runFolder({ ...folder }) : runRecord(fresh)));
      if (fresh) hotReload(fresh);
      return { live: true };
    },
    restart: async (id) => {
      const { folder, record } = await find(id);
      if (!folder && !record) return { live: true };
      const live = stop(id);
      if (folder ? !folder.enabled : record.enabled === false) return { live };
      await safely(id, () => (folder ? runFolder(folder) : runRecord(record)));
      if (record) hotReload(record);
      return { live };
    },
    setSetting,
    storeAddress,
    defaultStore: () => oc.release.config?.store ?? STORE,
  };

  oc.sdk.start = async () => {
    for (const item of builtIn().filter((entry) => entry.enabled)) await safely(item.id, () => runFolder(item));
    const embed = new URLSearchParams(location.search).has("embed");
    for (const record of await library.all()) {
      if (record.temporary && !embed) {
        await library.remove(record.id);
        continue;
      }
      if (record.enabled === false || (embed && !record.temporary)) continue;
      await safely(record.id, () => runRecord(record));
      hotReload(record);
    }
  };
})();
