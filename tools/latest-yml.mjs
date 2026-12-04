// Tạo latest.yml cho electron-updater (provider github)
import fs from "fs"; import crypto from "crypto"; import path from "path";
const [file, version] = process.argv.slice(2);
const buf = fs.readFileSync(file), name = path.basename(file);
const sha512 = crypto.createHash("sha512").update(buf).digest("base64");
const yml = `version: ${version}\nfiles:\n  - url: ${name}\n    sha512: ${sha512}\n    size: ${buf.length}\npath: ${name}\nsha512: ${sha512}\nreleaseDate: '${new Date().toISOString()}'\n`;
fs.writeFileSync(path.join(path.dirname(file), "latest.yml"), yml); console.log(yml);
