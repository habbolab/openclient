function compileBufferSync(i, e, t) {
  let r = [
    `
        var v = null;
        var v2 = null;
        var t = 0;
        var index = 0;
        var name = null;
        var arrayOffset = null;
    `,
  ];
  let a = 0;
  for (let o = 0; o < i.length; o++) {
    let d = i[o];
    let c = d.data.name;
    let f = false;
    let l = 0;
    for (let b = 0; b < uniformParsers.length; b++)
      if (uniformParsers[b].test(d.data)) {
        l = d.offset / 4;
        r.push(`name = "${c}";`, `offset += ${l - a};`, uniformParsers[b].ubo);
        f = true;
        break;
      }
    if (!f)
      if (d.data.size > 1) {
        l = d.offset / 4;
        r.push(t(d, l - a));
      } else {
        let b = e[d.data.type];
        l = d.offset / 4;
        r.push(`
                    v = uv.${c};
                    offset += ${l - a};
                    ${b};
                `);
      }
    a = l;
  }
  let s = r.join(`
`);
  return new Function("uv", "data", "dataInt32", "offset", s);
}
var initCompileBufferSync = __esm(() => {
  "use strict";

  initUniformParsers();
  __name(compileBufferSync, "compileBufferSync");
});
