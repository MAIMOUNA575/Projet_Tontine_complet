console.log("Hello via Bun!");require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// Créer une tontine
app.post("/api/tontines", async (req, res) => {
  const { nom, montant, frequence, dateDebut } = req.body;

  if (!nom || !(montant > 0) || !["HEBDO", "MENSUEL"].includes(frequence) || !dateDebut) {
    return res.status(400).json({ erreur: "Champs invalides" });
  }

  const tontine = await prisma.tontine.create({
    data: { nom, montant: Number(montant), frequence, dateDebut: new Date(dateDebut) },
  });
  res.status(201).json(tontine);
});

// Lister les tontines
app.get("/api/tontines", async (req, res) => {
  const tontines = await prisma.tontine.findMany({ include: { membres: true } });
  res.json(tontines);
});

// Ajouter un membre
app.post("/api/tontines/:id/membres", async (req, res) => {
  const { nom, telephone } = req.body;

  if (!nom || !telephone) {
    return res.status(400).json({ erreur: "Nom et téléphone requis" });
  }

  const membre = await prisma.membre.create({
    data: { nom, telephone, tontineId: Number(req.params.id) },
  });
  res.status(201).json(membre);
});


// Rappels : cotisations impayées dont le tour est dans les 3 jours ou déjà passé
app.get("/api/tontines/:id/rappels", async (req, res) => {
  try {
    const limite = new Date();
    limite.setDate(limite.getDate() + 3);

    const impayees = await prisma.cotisation.findMany({
      where: {
        payeeLe: null,
        tour: { tontineId: Number(req.params.id), date: { lte: limite } },
      },
      include: { membre: true, tour: { include: { beneficiaire: true } } },
      orderBy: { tour: { date: "asc" } },
    });

    const maintenant = new Date();
    res.json(impayees.map((c) => ({ ...c, enRetard: c.tour.date < maintenant })));
  } catch (e) {
    console.error(e);
    res.status(500).json({ erreur: "Erreur serveur" });
  }
});

// Historique : bilan par membre
app.get("/api/tontines/:id/historique", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const tontine = await prisma.tontine.findUnique({
      where: { id },
      include: {
        membres: { include: { cotisations: { include: { tour: true } }, tours: true } },
      },
    });
    if (!tontine) return res.status(404).json({ erreur: "Tontine introuvable" });

    const maintenant = new Date();
    const lignes = tontine.membres.map((m) => {
      const payees = m.cotisations.filter((c) => c.payeeLe).length;
      const retards = m.cotisations.filter((c) => !c.payeeLe && c.tour.date < maintenant).length;
      return {
        membreId: m.id,
        nom: m.nom,
        payees,
        total: m.cotisations.length,
        totalPaye: payees * tontine.montant,
        retards,
        aRecu: m.tours.some((t) => t.date < maintenant),
      };
    });
    res.json(lignes);
  } catch (e) {
    console.error(e);
    res.status(500).json({ erreur: "Erreur serveur" });
  }
});

app.listen(3000, () => console.log("le serveur tourne sur http://localhost:3000"));