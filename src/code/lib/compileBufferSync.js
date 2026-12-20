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
    let name = d.data.name;
    let f = false;
    let l = 0;
    for (let j = 0; j < uniformParsers.length; j++)
      if (uniformParsers[j].test(d.data)) {
        l = d.offset / 4;
        r.push(`name = "${name}";`, `offset += ${l - a};`, uniformParsers[j].ubo);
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
                    v = uv.${name};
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
