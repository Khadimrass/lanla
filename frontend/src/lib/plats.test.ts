import { CONNUS, INFOS, JEU, PORTRAITS } from "./infos";
import { changerLangue } from "./langue";
import { medaillon } from "./medaillon";
import { INDIGO } from "./couleurs";
import { nomPlat, PLATS } from "./plats";

it("tout ce que le modèle connaît a une histoire, une photo et une mesure", () => {
  for (const id of CONNUS) {
    expect(PLATS[id], id).toBeDefined();
    expect(PORTRAITS[id]?.auteur, id).toBeTruthy();
    expect(INFOS.mesures.plats[id].test, id).toBeGreaterThan(0);
  }
  expect(INFOS.classes.at(-1)).toBe("autre");
  expect(INFOS.biais).toHaveLength(INFOS.classes.length);
});

it("les cousins existent, et personne n'est son propre cousin", () => {
  for (const [id, p] of Object.entries(PLATS)) {
    expect(p.cousins, id).not.toContain(id);
    for (const c of p.cousins) expect(PLATS[c], `${id} : ${c}`).toBeDefined();
  }
});

it("les photos du jeu ont un auteur, une licence et un plat connu", () => {
  for (const p of JEU) {
    expect(CONNUS).toContain(p.plat);
    expect(p.auteur && p.page).toBeTruthy();
  }
  expect(new Set(JEU.map((p) => p.plat)).size).toBeGreaterThanOrEqual(10);
});

it("les noms suivent la langue", () => {
  expect(nomPlat("jollof")).toBe("Riz jollof");
  changerLangue("en");
  expect(nomPlat("jollof")).toBe("Jollof rice");
  expect(nomPlat("autre")).toBe("Something else");
});

it("la même graine donne le même médaillon", () => {
  expect(medaillon(INDIGO, 3)).toBe(medaillon(INDIGO, 3));
  expect(medaillon(INDIGO, 3)).not.toBe(medaillon(INDIGO, 4));
});
