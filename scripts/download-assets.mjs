import { writeFile, mkdir } from "node:fs/promises";
const photos = {
  hero: "photo-1519225421980-715cb0215aed",
  modern: "photo-1519225421980-715cb0215aed",
  traditional: "photo-1519741497674-611481863552",
  rustic: "photo-1511795409834-ef04bbd61622",
  garden: "photo-1464366400600-7168b8af9bc3",
  couple: "photo-1511285560929-80b456fea0bc"
};
await mkdir("public/images", { recursive: true });
for (const [name, id] of Object.entries(photos)) {
  const response = await fetch(`https://images.unsplash.com/${id}?auto=format&fit=crop&w=${name === "hero" ? 2000 : 900}&q=85`);
  if (!response.ok) throw new Error(`Asset ${name}: ${response.status}`);
  await writeFile(`public/images/${name}.jpg`, Buffer.from(await response.arrayBuffer()));
  console.log(`Downloaded ${name}`);
}
