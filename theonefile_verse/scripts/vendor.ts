// Copies the browser libraries from node_modules into public/. Run it with
// "bun run vendor" after changing the version of three or dompurify.
import { $ } from "bun";
import { join } from "path";

const root = join(import.meta.dir, "..");
const three = join(root, "node_modules/three");
const out = join(root, "public/vendor/three");

// three no longer publishes minified files, so they are made here.
for (const name of ["core", "module"]) {
  const source = join(three, `build/three.${name}.js`);
  const license = (await Bun.file(source).text()).match(/^\/\*\*[\s\S]*?\*\//)![0];
  const code = await $`bun build --no-bundle --minify --target=browser ${source}`.text();
  await Bun.write(join(out, `three.${name}.min.js`), license + "\n" + code.replaceAll("three.core.js", "three.core.min.js"));
}

// The addons that are in use, with "three" pointing to the file above.
for await (const file of new Bun.Glob("**/*.js").scan(join(out, "addons"))) {
  const code = await Bun.file(join(three, "examples/jsm", file)).text();
  await Bun.write(join(out, "addons", file), code.replaceAll("from 'three';", "from '../../three.module.min.js';"));
}

await Bun.write(join(root, "public/dompurify.min.js"), Bun.file(join(root, "node_modules/dompurify/dist/purify.min.js")));
