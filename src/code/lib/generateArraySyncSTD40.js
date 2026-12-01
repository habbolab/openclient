function generateArraySyncSTD40(i, e) {
  let t = Math.max(wgslToStd40Size[i.data.type] / 16, 1);
  let r = i.data.value.length / i.data.size;
  let a = (4 - (r % 4)) % 4;
  let s = i.data.type.indexOf("i32") >= 0 ? "dataInt32" : "data";
  return `
        v = uv.${i.data.name};
        offset += ${e};

        arrayOffset = offset;

        t = 0;

        for(var i=0; i < ${i.data.size * t}; i++)
        {
            for(var j = 0; j < ${r}; j++)
            {
                ${s}[arrayOffset++] = v[t++];
            }
            ${a !== 0 ? `arrayOffset += ${a};` : ""}
        }
    `;
}
var initGenerateArraySyncSTD40 = __esm(() => {
  "use strict";

  initCreateUboElementsSTD40();
  __name(generateArraySyncSTD40, "generateArraySyncSTD40");
});
