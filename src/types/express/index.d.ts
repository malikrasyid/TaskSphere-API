import { User } from '../../models/types';

declare global {
  namespace Express {
    export interface Request {
      // We will attach the Supabase UUID here after verifying the token
      user?: { id: string }; 
    }
  }
}