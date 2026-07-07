import { log } from 'node:console';
import fs from 'node:fs/promises';
import path from 'node:path';
import nunjucks from 'nunjucks';
import { parse } from 'smol-toml';

const configDir = "./config"
const templateFile = "./templates/configuration.ts.j2"
const outputFile = "./src/gen/configuration.ts"

const engines = [];
const bookmarks = [];

async function* getConfigFiles(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
        const entryPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            yield* getConfigFiles(entryPath);
        }
        else if (entry.name.toLowerCase().endsWith(".toml")) {
            yield entryPath;
        }
    }
}

for await (const filePath of getConfigFiles(configDir)) {
    const contents = await fs.readFile(filePath, { encoding: "utf8", flag: "r" });
    const config = parse(contents);

    const bookmarkDefs = config["bookmarks"];
    if (bookmarkDefs) {
        bookmarks.push(...bookmarkDefs);
    }

    const engineDefs = config["engines"];
    if (engineDefs) {
        engines.push(...engineDefs);
    }
}


////
const env = new nunjucks.Environment({
    autoescape: false
});
env.addFilter('toJson', function (value) {
    return JSON.stringify(value);
});


const templateData = await fs.readFile(templateFile, { encoding: "utf8", flag: "r" });
const template = nunjucks.compile(templateData, env);

const outputData = template.render({ bookmarks, engines });

await fs.writeFile(outputFile, outputData);
