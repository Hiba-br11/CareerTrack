
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';

export async function protect(req, res, next) {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: 'Non authentifié',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: Number(decoded.id) },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        specialty: true,
        educationLevel: true,
        role: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: 'Utilisateur introuvable ou désactivé',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Token invalide ou expiré',
    });
  }
}
