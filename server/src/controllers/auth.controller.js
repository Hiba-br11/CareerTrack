
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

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

function setTokenCookie(res, userId) {
  const token = jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.cookie('token', token, COOKIE_OPTIONS);
}

export async function register(req, res) {
  try {
    const { nom, prenom, email, password, specialite, niveau } = req.body;

    if (!nom?.trim() || !prenom?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: 'Veuillez remplir tous les champs obligatoires',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Le mot de passe doit contenir au moins 8 caractères',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Cette adresse email est déjà utilisée',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        lastName: nom.trim(),
        firstName: prenom.trim(),
        email: normalizedEmail,
        passwordHash,
        specialty: specialite?.trim() || null,
        educationLevel: niveau?.trim() || null,
      },
    });

    setTokenCookie(res, user.id);

    return res.status(201).json({
      message: 'Inscription réussie',
      user: publicUser(user),
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({
        message: 'Cette adresse email est déjà utilisée',
      });
    }

    return res.status(500).json({
      message: 'Erreur lors de l’inscription',
    });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: 'Email et mot de passe obligatoires',
      });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: 'Email ou mot de passe incorrect',
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatch) {
      return res.status(401).json({
        message: 'Email ou mot de passe incorrect',
      });
    }

    setTokenCookie(res, user.id);

    return res.json({
      message: 'Connexion réussie',
      user: publicUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Erreur lors de la connexion',
    });
  }
}

export function logout(_req, res) {
  res.clearCookie('token', COOKIE_OPTIONS);
  return res.json({ message: 'Déconnexion réussie' });
}

export function me(req, res) {
  return res.json({ user: publicUser(req.user) });
}
