import { carre, douxmax, type Infos, lire, tenseur } from "./lecture";

const infos = { classes: ["mafe", "yassa", "autre"], biais: [0, 0.5, 0], temperature: 1 } as Infos;

it("la note d'un plat est la moyenne de sa carte, plus son biais", () => {
  const cartes = [4, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0];
  const { rang, carte, cote } = lire(cartes, infos);
  expect(rang.map((r) => r.id)).toEqual(["yassa", "mafe", "autre"]);
  const p = douxmax([1, 1.5, 0]);
  expect(rang[0].proba).toBeCloseTo(p[1]);
  expect(cote).toBe(2);
  expect(carte).toEqual([1, 1, 1, 1]);
});

it("la carte montre la zone qui a compté, et rien de négatif", () => {
  expect(lire([8, -3, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0], infos).carte).toEqual([1, 0, 0, 0.25]);
});

it("une température plus haute rend le modèle moins sûr", () => {
  expect(douxmax([3, 1], 2)[0]).toBeLessThan(douxmax([3, 1], 1)[0]);
  expect(douxmax([1000, 0])[0]).toBe(1);
});

it("coupe le carré du centre et range les couleurs en trois plans", () => {
  expect(carre(400, 300)).toEqual({ x: 50, y: 0, cote: 300 });
  expect([...tenseur([255, 0, 0, 255, 0, 255, 0, 255], [0, 0, 0], [1, 1, 1])]).toEqual([1, 0, 0, 1, 0, 0]);
});
