function extractStructAndGroups(i) {
  let e = /(^|[^/])@(group|binding)\(\d+\)[^;]+;/g;
  let t = /@group\((\d+)\)/;
  let r = /@binding\((\d+)\)/;
  let a = /var(<[^>]+>)? (\w+)/;
  let s = /:\s*([\w<>]+)/;
  let o = /struct\s+(\w+)\s*{([^}]+)}/g;
  let d = /(\w+)\s*:\s*([\w\<\>]+)/g;
  let c = /struct\s+(\w+)/;
  let f = i.match(e)?.map((b) => {
    let _ = b.match(a);
    let u = _?.[1] ?? "";
    let p;
    if (u === "<uniform>") {
      p = "uniform";
    } else {
      if (u.startsWith("<storage")) {
        p = "storage";
      }
    }
    return {
      group: parseInt(b.match(t)[1], 10),
      binding: parseInt(b.match(r)[1], 10),
      name: _[2],
      accessMode: p,
      type: b.match(s)[1],
    };
  });
  if (!f) return { groups: [], structs: [] };
  let l =
    i
      .match(o)
      ?.map((b) => {
        let _ = b.match(c)[1];
        let u = b.match(d).reduce((p, m) => {
          let [v, w] = m.split(":");
          p[v.trim()] = w.trim();
          return p;
        }, {});
        return u ? { name: _, members: u } : null;
      })
      .filter(({ name: b }) => f.some((_) => _.type === b || _.type.includes(`<${b}>`))) ?? [];
  return { groups: f, structs: l };
}
var initExtractStructAndGroups = __esm(() => {
  "use strict";

  __name(extractStructAndGroups, "extractStructAndGroups");
});
