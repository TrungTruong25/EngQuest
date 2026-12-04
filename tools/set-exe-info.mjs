// Gắn icon + thông tin phiên bản vào EngQuest.exe (thay cho rcedit/wine)
import * as ResEdit from "resedit";
import fs from "fs";
const [exe, ico, version] = process.argv.slice(2);
const data = fs.readFileSync(exe);
const pe = ResEdit.NtExecutable.from(data, { ignoreCert: true });
const res = ResEdit.NtExecutableResource.from(pe);
const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(ico));
const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
const gid = groups.length ? groups[0].id : 1, lang = groups.length ? groups[0].lang : 1033;
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, gid, lang, iconFile.icons.map(i => i.data));
const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
const [a, b, c] = version.split(".").map(Number);
vi.setFileVersion(a, b, c, 0, 1033); vi.setProductVersion(a, b, c, 0, 1033);
vi.setStringValues({ lang: 1033, codepage: 1200 }, { FileDescription: "EngQuest - Hoc tieng Anh", ProductName: "EngQuest", CompanyName: "Trung", LegalCopyright: "Trung", OriginalFilename: "EngQuest.exe", InternalName: "EngQuest", FileVersion: version, ProductVersion: version });
vi.outputToResourceEntries(res.entries);
res.outputResource(pe);
fs.writeFileSync(exe, Buffer.from(pe.generate()));
console.log("exe updated", exe);
