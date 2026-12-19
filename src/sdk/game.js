(() => {
  const USER = 100;
  const FLOOR = 10;
  const WALL = 20;
  const KINDS = { 1: "user", 2: "pet", 3: "bot", 4: "bot" };
  let engine = null;
  oc.sdk.global.wrap("RoomEngine", "initComponent", function (original, ...args) {
    engine = this;
    return original(...args);
  });

  const session = () => engine?.roomSessionManager?.getSession?.(engine.activeRoomId) ?? null;
  const self = () => engine?.sessionDataManager ?? null;
  const values = (map) => (map?.getValues ? map.getValues() : []);

  const position = (object) => {
    const location = object?.getLocation?.();
    const direction = object?.getDirection?.();
    return {
      x: location?.x ?? null,
      y: location?.y ?? null,
      z: location?.z ?? null,
      dir: direction ? (((Math.round(direction.x / 45) % 8) + 8) % 8) : null,
    };
  };

  const userOf = (data) => {
    if (!data) return null;
    const object = engine?.getRoomObject?.(engine.activeRoomId, data.roomObjectId, USER);
    return {
      index: data.roomObjectId,
      id: data.webID,
      name: data.name,
      kind: KINDS[data.type] ?? "user",
      figure: data.figure,
      gender: data.sex,
      motto: data.custom,
      group: data.groupName || null,
      ...position(object),
    };
  };

  const furniOf = (object, wall) => {
    const model = object?.getModel?.();
    const typeId = model?.getNumber?.("furniture_type_id") ?? null;
    const data = typeId == null ? null : wall ? self()?.getWallItemData?.(typeId) : self()?.getFloorItemData?.(typeId);
    return {
      id: object.getId(),
      wall,
      typeId,
      className: data?.className ?? object.getType?.() ?? "",
      name: data?.localizedName ?? data?.name ?? "",
      state: object.getState?.(0) ?? null,
      ownerId: model?.getNumber?.("furniture_owner_id") ?? null,
      owner: model?.getString?.("furniture_owner_name") ?? "",
      ...position(object),
    };
  };

  const itemOf = (data) => {
    if (!data) return null;
    const info = data.type >= 0 ? self()?.getFloorItemData?.(data.type) : null;
    return {
      id: data.id,
      wall: false,
      typeId: data.type,
      className: info?.className ?? data.staticClass ?? "",
      name: info?.localizedName ?? info?.name ?? "",
      state: data.state ?? null,
      ownerId: data.ownerId ?? null,
      owner: data.ownerName ?? "",
      x: data.x ?? null,
      y: data.y ?? null,
      z: data.z ?? null,
      dir: data.dir == null ? null : ((Math.round(data.dir / 45) % 8) + 8) % 8,
    };
  };

  const users = () => values(session()?.userDataManager?._userDataByRoomIndex).filter(Boolean).map(userOf);
  const objects = (category) => (engine && engine.activeRoomId >= 0 ? engine.getRoomObjects?.(engine.activeRoomId, category) ?? [] : []);
  const find = (who) => {
    const list = users();
    if (typeof who == "number") return list.find((user) => user.index === who) ?? list.find((user) => user.id === who) ?? null;
    const name = String(who).toLowerCase();
    return list.find((user) => String(user.name).toLowerCase() === name) ?? null;
  };

  const room = () => {
    const current = session();
    if (!current) return null;
    return {
      id: current.roomId,
      isOwner: current.isRoomOwner,
      controllerLevel: current.roomControllerLevel,
      get users() {
        return users();
      },
      get furni() {
        return objects(FLOOR).map((object) => furniOf(object, false));
      },
      get wallItems() {
        return objects(WALL).map((object) => furniOf(object, true));
      },
      user: find,
      item: (id) => {
        const floor = engine?.getRoomObject?.(engine.activeRoomId, id, FLOOR);
        if (floor) return furniOf(floor, false);
        const wall = engine?.getRoomObject?.(engine.activeRoomId, id, WALL);
        return wall ? furniOf(wall, true) : null;
      },
    };
  };

  let watching = false;
  const watch = () => {
    if (watching) return;
    watching = true;
    const { packets } = oc.sdk.global;
    const emit = oc.sdk.emit;
    const chat = (type) => (message) => {
      const values = message.values;
      const user = userOf(session()?.userDataManager?.getUserDataByIndex?.(values.userId));
      emit(`game:${type}`, { type, user, text: values.text, style: values.styleId, message });
      emit("game:message", { type, user, text: values.text, style: values.styleId, message });
    };
    packets.intercept("in", "Chat", chat("chat"));
    packets.intercept("in", "Shout", chat("shout"));
    packets.intercept("in", "Whisper", chat("whisper"));
    packets.intercept("in", "Users", (message) => {
      const parser = message.values;
      for (let at = 0; at < (parser.getUserCount?.() ?? 0); at++) {
        const data = parser.getUser(at);
        emit("game:userJoin", { user: { index: data.roomIndex, id: data.webID, name: data.name, kind: KINDS[data.userType] ?? "user", figure: data.figure, gender: data.sex, motto: data.custom, group: data.groupName || null, x: data.x, y: data.y, z: data.z, dir: data.dir }, message });
      }
    });
    packets.intercept("in", "UserRemove", (message) => {
      emit("game:userLeave", { user: userOf(session()?.userDataManager?.getUserDataByIndex?.(Number(message.values.id))), index: Number(message.values.id), message });
    });
    packets.intercept("in", "ObjectAdd", (message) => emit("game:furniAdd", { item: itemOf(message.values.data), data: packets.plain(message.values.data), message }));
    packets.intercept("in", "ObjectUpdate", (message) => emit("game:furniMove", { item: itemOf(message.values.data), data: packets.plain(message.values.data), message }));
    packets.intercept("in", "ObjectRemove", (message) => emit("game:furniRemove", { id: Number(message.values.id), message }));
    packets.intercept("in", "RoomReady", (message) => emit("game:roomEnter", { id: message.values.roomId, message }));
    packets.intercept("in", "CloseConnection", (message) => emit("game:roomLeave", { message }));
    packets.intercept("in", "AuthenticationOK", () => emit("login", {}));
  };
  oc.sdk.demand?.((type) => type === "login" || String(type).startsWith("game:"), watch);

  const CHANGES = ["RoomReady", "CloseConnection", "Users", "UserRemove", "UserUpdate", "UserChange", "UserObject", "FigureUpdate", "Objects", "ObjectAdd", "ObjectUpdate", "ObjectRemove", "ObjectRemoveMultiple", "ObjectDataUpdate", "ObjectsDataUpdate", "SlideObjectBundle", "WiredMovements", "Items", "ItemAdd", "ItemUpdate", "ItemRemove", "ItemRemoveMultiple", "YouAreController", "YouAreNotController", "YouAreOwner"];
  const watchers = new Set();
  let tracking = false;
  let queued = false;
  const frame = globalThis.requestAnimationFrame ?? ((fn) => setTimeout(fn, 16));
  const changed = () => {
    if (queued || !watchers.size) return;
    queued = true;
    frame(() => {
      queued = false;
      for (const watcher of [...watchers]) watcher();
    });
  };
  const track = () => {
    if (tracking) return;
    tracking = true;
    oc.sdk.global.packets.intercept("in", CHANGES, changed);
  };

  oc.sdk.feature("game", (context) => {
    watch();
    const need = () => {
      const current = session();
      if (!current) throw new Error("you are not in a room");
      return current;
    };
    const send = (...args) => oc.sdk.global.packets.send(...args);
    return {
      get ready() {
        return engine != null;
      },
      get me() {
        const data = self();
        if (!data) return null;
        const inRoom = session() ? users().find((user) => user.id === data.userId && user.kind === "user") : null;
        return { id: data.userId, name: data.userName, figure: data.figure, gender: data.gender, club: data.clubLevel, ...(inRoom ? { index: inRoom.index, x: inRoom.x, y: inRoom.y, z: inRoom.z, dir: inRoom.dir } : {}) };
      },
      get room() {
        return room();
      },
      watch: (fn) => {
        track();
        const run = context.guard(fn, "a game watcher");
        watchers.add(run);
        return context.own(() => watchers.delete(run));
      },
      on: (type, fn) => context.on(type.includes(":") || ["login", "connect", "disconnect"].includes(type) ? type : `game:${type}`, fn),
      say: (text, style = 0) => need().sendChatMessage(String(text), style),
      shout: (text, style = 0) => need().sendShoutMessage(String(text), style),
      whisper: (to, text, style = 0) => need().sendWhisperMessage(typeof to == "object" ? to.name : to, String(text), style),
      walk: (x, y) => send("MoveAvatar", { x, y }),
      sign: (number) => need().sendSignMessage(number),
      dance: (style = 1) => need().sendDanceMessage(style),
      wave: () => need().sendAvatarExpressionMessage(1),
      sit: (on = true) => need().sendChangePostureMessage(on ? 1 : 0),
      move: (item, x, y, dir = 0) => send("MoveObject", { objectId: typeof item == "object" ? item.id : item, x, y, direction: dir }),
      use: (item, param = 0) => send("UseFurniture", { objectId: typeof item == "object" ? item.id : item, param }),
      pickup: (item) => {
        const found = typeof item == "object" ? item : room()?.item(item);
        return send("PickupObject", { objectId: typeof item == "object" ? item.id : item, objectCategory: found?.wall ? WALL : FLOOR });
      },
      goTo: (roomId) => engine?.roomSessionManager?.gotoRoom?.(roomId),
      get engine() {
        return engine;
      },
      get session() {
        return session();
      },
    };
  });
})();
