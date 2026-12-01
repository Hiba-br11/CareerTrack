
import prisma from '../config/prisma.js';

function publicUser(user) {
  return {
    id: user.id,
    nom: user.lastName,
    prenom: user.firstName,
    email: user.email,
    specialite: user.specialty,
    niveau: user.educationLevel,
  };
}

export function getProfile(req, res) {
  return res.json({
    user: publicUser(req.user),
  });
}

export async function updateProfile(req, res) {
  try {
    const { nom, prenom, specialite, niveau } = req.body;

    if (nom !== undefined && !nom.trim()) {
      return res.status(400).json({
        message: 'Le nom ne peut pas être vide',
      });
    }

    if (prenom !== undefined && !prenom.trim()) {
      return res.status(400).json({
        message: 'Le prénom ne peut pas être vide',
      });
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(nom !== undefined && { lastName: nom.trim() }),
        ...(prenom !== undefined && { firstName: prenom.trim() }),
        ...(specialite !== undefined && {
          specialty: specialite.trim() || null,
        }),
        ...(niveau !== undefined && {
          educationLevel: niveau.trim() || null,
        }),
      },
    });

    return res.json({
      message: 'Profil mis à jour avec succès',
      user: publicUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Erreur lors de la mise à jour du profil',
    });
  }
}
