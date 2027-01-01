import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { App } from "./App";
import { CONNUS, JEU } from "./lib/infos";
import { changerLangue } from "./lib/langue";
import { nomPlat, PLATS } from "./lib/plats";
import { tirer } from "./pages/Jeu";

// Le vrai modèle tourne dans un navigateur : ici, on joue sa réponse et on vérifie ce que la page en fait
const regarder = vi.hoisted(() => vi.fn());
const reseau = vi.hoisted(() => ({ coupe: false }));
vi.mock("./lib/modele", () => ({
  regarder: async (x: { donnee?: boolean }) => {
    if (reseau.coupe) throw new Error("réseau");
    x.donnee = true; // comme le navigateur : la photo part avec le modèle, la page ne peut plus la lire
    return regarder(x);
  },
  preparerModele: () => {}, useModele: () => ({ part: 1, pret: true, erreur: false }),
}));
vi.mock("./lib/photo", async () => ({
  lirePhoto: async (s: Blob | string) => {
    if (typeof s !== "string" && s.type === "image/heic") throw new Error("illisible");
    return {};
  },
  couleursDe: (x: { donnee?: boolean }) => {
    if (x.donnee) throw new Error("The image source is detached");
    return PALETTE;
  },
}));
const PALETTE = { sombre: false, fond: "#ffa23e", encre: "#341600", fort: "#b86b00", autre: "#075c19", clair: "#ffefe0", nuit: "#341600" };
const reponse = (...rang: [string, number][]) => ({ rang: rang.map(([id, proba]) => ({ id, proba })), carte: [1, 0, 0, 0], cote: 2, ms: 80 });
beforeAll(() => {
  vi.stubGlobal("scrollTo", () => Promise.resolve()); // comme les Chrome récents
  URL.createObjectURL = () => "blob:photo";
});
beforeEach(() => regarder.mockReset());
const ouvrir = (chemin = "/") => render(<MemoryRouter initialEntries={[chemin]}><App /></MemoryRouter>);
const titre = () => screen.getByRole("heading", { level: 1 }).textContent;
const envoyer = (type = "image/jpeg") => userEvent.upload(screen.getByTestId("fichier"), new File(["x"], "plat.jpg", { type }));

it("invite à poser un plat", () => {
  ouvrir();
  expect(titre()).toBe("C’est quoice plat ?");
  expect(screen.getByText(new RegExp(`reconnaît ${CONNUS.length} plats`))).toBeInTheDocument();
});

it("reconnaît un plat, prend ses couleurs et montre où il a regardé", async () => {
  regarder.mockResolvedValue(reponse(["thieboudienne", 0.91], ["jollof", 0.06], ["autre", 0.02], ["waakye", 0.001]));
  const { container } = ouvrir();
  await envoyer();
  await waitFor(() => expect(titre()).toBe("Thieboudienne"));
  expect(screen.getByText("J’en suis sûr à 91 %")).toBeInTheDocument();
  expect(screen.getByText("Sinon : Riz jollof (6 %).")).toBeInTheDocument();
  expect(container.querySelector<HTMLElement>(".page")!.style.getPropertyValue("--fond")).toBe(PALETTE.fond);
  await userEvent.click(screen.getByRole("button", { name: "Où j’ai regardé" }));
  expect(container.querySelector(".eteint")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Une autre photo" }));
  expect(titre()).toBe("C’est quoice plat ?");
});

it("dit qu'il ne sait pas plutôt que d'inventer", async () => {
  regarder.mockResolvedValue(reponse(["autre", 0.8], ["jollof", 0.1], ["yassa", 0.05]));
  ouvrir();
  await envoyer();
  await waitFor(() => expect(titre()).toBe("Celui-là, je ne le connais pas"));
  expect(screen.queryByRole("button", { name: "Où j’ai regardé" })).toBeNull();
});

it("explique ce qui ne va pas quand la photo ou le modèle ne s'ouvre pas", async () => {
  ouvrir();
  await envoyer("image/heic");
  await waitFor(() => expect(titre()).toBe("Je n’arrive pas à ouvrir cette photo"));
  reseau.coupe = true;
  await envoyer();
  await waitFor(() => expect(titre()).toBe("Le modèle n’a pas pu se charger"));
  reseau.coupe = false;
});

it("essaie avec une photo du site", async () => {
  regarder.mockResolvedValue(reponse(["injera", 0.6], ["autre", 0.2]));
  ouvrir();
  await userEvent.click(screen.getByRole("button", { name: "Photo d’essai 1" }));
  await waitFor(() => expect(titre()).toBe("Injera"));
  expect(screen.getByText("Je crois bien, à 60 %")).toBeInTheDocument();
});

it("tire dix plats différents, avec la bonne réponse parmi les quatre", () => {
  const partie = tirer(42);
  expect(partie).toHaveLength(10);
  expect(new Set(partie.map((p) => p.photo.plat)).size).toBe(10);
  for (const { photo, choix } of partie) {
    expect(new Set(choix).size).toBe(4);
    expect(choix).toContain(photo.plat);
  }
  expect(tirer(42)).toEqual(partie);
  expect(tirer(43)).not.toEqual(partie);
});

it("joue une partie entière contre la machine", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  const partie = tirer(5e8);
  // La machine ne trouve que la première
  partie.forEach(({ photo, choix }, i) => regarder.mockResolvedValueOnce(reponse(["autre", 0.5], [i === 0 ? photo.plat : choix.find((c) => c !== photo.plat)!, 0.3], [photo.plat, 0.1])));
  ouvrir("/jeu");
  for (const [i, { photo }] of partie.entries()) {
    await waitFor(() => expect(regarder).toHaveBeenCalledTimes(i + 1));
    await userEvent.click(screen.getByRole("button", { name: nomPlat(photo.plat) }));
    expect(await screen.findByText(/^Bien vu/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: i < 9 ? "Photo suivante" : "Voir le résultat" }));
  }
  expect(titre()).toBe("Tu as gagné !");
  expect(screen.getByText("Tu as trouvé 10 plats sur 10, et la machine 1.")).toBeInTheDocument();
});

it("compte la réponse de la machine même si on passe vite à la photo suivante", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  const [{ photo }, suivante] = tirer(5e8);
  let repondre: (r: ReturnType<typeof reponse>) => void = () => {};
  regarder.mockImplementationOnce(() => new Promise((oui) => (repondre = oui))).mockResolvedValue(reponse([suivante.photo.plat, 1]));
  ouvrir("/jeu");
  await waitFor(() => expect(regarder).toHaveBeenCalledTimes(1));
  await userEvent.click(screen.getByRole("button", { name: nomPlat(photo.plat) }));
  expect(screen.getByText(/réfléchit encore/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Photo suivante" }));
  repondre(reponse([photo.plat, 0.9]));
  await waitFor(() => expect(screen.getByRole("region", { name: "Le score" })).toHaveTextContent("La machine1"));
  expect(screen.getByRole("button", { name: nomPlat(suivante.photo.plat) })).toBeEnabled();
});

it("montre tous les plats, rangés par région, et la fiche de chacun", async () => {
  ouvrir("/plats");
  expect(titre()).toBe(`${CONNUS.length} plats, un continent`);
  await userEvent.click(screen.getByRole("link", { name: "Injera" }));
  expect(titre()).toBe("Injera");
  expect(screen.getByText(PLATS.injera.histoire[0])).toBeInTheDocument();
  expect(screen.getByText(/jamais vues, le modèle l’a reconnu/)).toBeInTheDocument();
});

it("donne les vraies mesures dans la méthode", () => {
  ouvrir("/methode");
  expect(screen.getAllByText(/ sur \d+$/)).toHaveLength(CONNUS.length);
});

it("existe en anglais", async () => {
  changerLangue("en");
  ouvrir("/jeu");
  expect(titre()).toBe("You or the machine?");
  await userEvent.click(within(screen.getByRole("group", { name: "Language" })).getByRole("button", { name: "FR, français" }));
  expect(titre()).toBe("Toi ou la machine ?");
});

it("n'a rien oublié de traduire dans les fiches", () => {
  expect(JEU.filter((p) => p.essai).length).toBeGreaterThanOrEqual(4);
  for (const p of Object.values(PLATS)) for (const d of [p.pays, p.histoire]) expect(d.every((x) => x.length > 2)).toBe(true);
  expect(JEU.length).toBeGreaterThan(0);
});
