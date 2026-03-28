import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid token format' });
  }

  const token = authHeader.split(' ')[1];
  const secret = process.env.SUPABASE_JWT_SECRET;

  if (!secret) {
    console.error('CRITICAL: SUPABASE_JWT_SECRET is missing in .env');
    return res.status(500).json({ error: 'Internal Server Error' });
  }

  try {
    // Verify the token signature. If it fails or is expired, it throws an error.
    const decoded = jwt.verify(token, secret) as jwt.JwtPayload;
    
    // Supabase stores the user's UUID in the 'sub' claim of the JWT
    if (decoded.sub) {
      req.user = { id: decoded.sub };
      next(); // Authentication passed, proceed to the controller
    } else {
      res.status(401).json({ error: 'Unauthorized: Invalid token payload' });
    }
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized: Token expired or invalid' });
  }
};