// patch 077-protocol-at-start
var ocProtocol = (() => {
  const pairs = (value) => Object.entries(value ?? {}).filter(([a, b]) => typeof a == "string" && typeof b == "string");
  function useKey(value, from) {
    if (typeof value != "string") return;
    const key = value.trim();
    if (key && !/^[0-9a-fA-F]+$/.test(key)) throw new Error(`${from}: key is not hex`);
    globalThis.__ocKey = key;
  }
  function apply(data, from) {
    if (data?.format !== 1) throw new Error(`${from} is not a protocol file`);
    if (
      data.subprotocol !== undefined &&
      (typeof data.subprotocol != "string" || !/^[!#-'*+.0-9A-Z^-z|~-]+$/.test(data.subprotocol))
    )
      throw new Error(`${from}: subprotocol is not a WebSocket protocol name`);
    useKey(data.key, from);
    globalThis.__ocProtocol = Object.freeze(data);
    const words = pairs(data.words);
    const byId = (kind) =>
      new Map(
        Object.entries(data.wordsFor ?? {})
          .filter(([name]) => Number.isInteger(data[kind]?.[name]))
          .map(([name, value]) => [data[kind][name], pairs(value)]),
      );
    const [sent, read] = [byId("composers"), byId("events")];
    globalThis.__ocWords = Object.freeze({
      out: new Map(words),
      in: new Map(words.map(([a, b]) => [b, a])),
      sent: new Map([...sent].map(([id, list]) => [id, new Map(list)])),
      read: new Map([...read].map(([id, list]) => [id, new Map(list.map(([a, b]) => [b, a]))])),
    });
  }
  return { apply, useKey };
})();
// end patch 077-protocol-at-start
