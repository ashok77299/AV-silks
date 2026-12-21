import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {endSession} from "../src/services/sessionRecovery.mjs";
const nav=fs.readFileSync(new URL("../src/components/Navbar.jsx",import.meta.url),"utf8");
const handler=nav.match(/async function handleLogout\(\) \{[\s\S]*?\n  \}/)?.[0]||"";
test("fresh login document follows successful logout",()=>{
 assert.ok(handler.includes("await endSession(auth,signOut,window);"));
 assert.ok(handler.includes('window.location.replace("/login");'));
 assert.ok(handler.indexOf("await endSession")<handler.indexOf("window.location.replace"));
 assert.doesNotMatch(handler,/\bnavigate\(/);
});
test("do not leave the page on failed logout",()=>{
 assert.match(handler,/catch\(error\)\{[^}]+return;\s*\}\s*(?:\/\/[^\n]*\n\s*)?window\.location\.replace/);
});
test("logout must be confirmed before redirect",async()=>{
 await assert.rejects(endSession({currentUser:{uid:"demo"}},async()=>{},{}),{code:"session/active"});
});
