import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const src=fs.readFileSync(new URL("../src/pages/ProductDetails.jsx",import.meta.url),"utf8");
test("opens at gallery before paint",()=>{
 assert.match(src,/React\.useLayoutEffect\(\(\) => \{[^}]+window\.scrollTo\(\{top:0,left:0,behavior:"instant"\}\)/);
 assert.ok(src.indexOf("const openedProductId")<src.indexOf("if (!product)"));
});
test("waits for product data and ignores updates for the same id",()=>{
 assert.ok(src.includes("if (!productReady || openedProductId.current === id) return;"));
 assert.ok(src.includes("}, [id,productReady]);"));
});
