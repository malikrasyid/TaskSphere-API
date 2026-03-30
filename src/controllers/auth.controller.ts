import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, full_name } = req.body;
    
    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'Email, password, and full name are required' });
    }

    const newUser = await AuthService.register(email, password, full_name);
    
    res.status(201).json({ 
      message: 'Registration successful. Please check your email to verify your account.',
      user: newUser 
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== 'string') {
      return res.status(400).json({ error: 'Invalid or missing verification token' });
    }

    await AuthService.verifyEmail(token);
    
    res.status(200).json({ message: 'Email verified successfully. You can now log in.' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const authData = await AuthService.login(email, password);
    
    res.status(200).json(authData);
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
};