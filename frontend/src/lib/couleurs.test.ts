import { contraste, couleur, groupes, INDIGO, nappe, versOk } from "./couleurs";

const uni = (r: number, g: number, b: number, n = 200) => Array.from({ length: n }, () => [r, g, b, 255]).flat();

it("passe du sRVB à OKLab et revient", () => {
  for (const [r, g, b] of [[200, 90, 20], [20, 120, 60], [240, 240, 235]]) {
    const [L, a, bb] = versOk(r, g, b);
    const h = couleur(L, Math.hypot(a, bb), Math.atan2(bb, a));
    const retour = [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16));
    [r, g, b].forEach((x, i) => expect(Math.abs(retour[i] - x)).toBeLessThanOrEqual(3));
  }
});

it("retrouve les parts de deux couleurs", () => {
  const g = groupes([...uni(200, 90, 20, 300), ...uni(20, 120, 60, 100)]).filter((x) => x.part > 0);
  expect(g.map((x) => x.part).sort()).toEqual([0.25, 0.75]);
});

it("garde un texte lisible quelle que soit la photo", () => {
  // Toutes les teintes, claires, moyennes et sombres, avec ou sans deuxième couleur
  for (let t = 0; t < 360; t += 15)
    for (const l of [40, 120, 210]) {
      const c = [0, 2, 4].map((k) => Math.max(0, Math.min(255, l + 60 * Math.cos((t * Math.PI) / 180 + k))));
      for (const autre of [[250, 250, 250], [30, 140, 40], [150, 30, 20]]) {
        const n = nappe([...uni(c[0], c[1], c[2], 150), ...uni(autre[0], autre[1], autre[2], 60)]);
        expect(contraste(n.encre, n.fond)).toBeGreaterThan(4.5);
        expect(contraste(n.autre, n.fond)).toBeGreaterThan(3);
        expect(contraste(n.nuit, n.clair)).toBeGreaterThan(4.5);
      }
    }
  expect(contraste(INDIGO.encre, INDIGO.fond)).toBeGreaterThan(7);
});

it("donne une nappe sombre à un plat sombre", () => {
  expect(nappe(uni(60, 30, 15)).sombre).toBe(true);
  expect(nappe(uni(220, 170, 80)).sombre).toBe(false);
});
