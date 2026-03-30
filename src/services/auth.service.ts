import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { Resend } from 'resend';
import { pool } from '../config/db';

const resend = new Resend(process.env.RESEND_API_KEY);

export class AuthService {
  static async register(email: string, password: string, fullName: string) {
    const checkQuery = `SELECT id FROM users WHERE email = $1`;
    const checkResult = await pool.query(checkQuery, [email]);
    if (checkResult.rows.length > 0) throw new Error('Email is already registered');

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Generate a secure verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const insertQuery = `
      INSERT INTO users (email, password_hash, full_name, verification_token)
      VALUES ($1, $2, $3, $4)
      RETURNING id, email, full_name;
    `;
    const { rows } = await pool.query(insertQuery, [email, passwordHash, fullName, verificationToken]);
    const newUser = rows[0];

    // Send Verification Email
    const verifyUrl = `${process.env.FRONTEND_URL}/verify?token=${verificationToken}`;
    
    await resend.emails.send({
      from: 'Task Sphere <onboarding@resend.dev>', // Update this when you verify your own domain
      to: email,
      subject: 'Verify your Task Sphere account',
      html: `
        <h2>Welcome to Task Sphere, ${fullName}!</h2>
        <p>Please click the link below to verify your developer account:</p>
        <a href="${verifyUrl}" style="padding: 10px 20px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px;">Verify Email</a>
      `,
    });

    return newUser;
  }

  static async verifyEmail(token: string) {
    const query = `
      UPDATE users 
      SET is_verified = TRUE, verification_token = NULL, updated_at = NOW()
      WHERE verification_token = $1
      RETURNING id, email;
    `;
    const { rows } = await pool.query(query, [token]);
    
    if (rows.length === 0) throw new Error('Invalid or expired verification token');
    return rows[0];
  }

  static async login(email: string, password: string) {
    const query = `SELECT * FROM users WHERE email = $1`;
    const { rows } = await pool.query(query, [email]);
    const user = rows[0];

    if (!user) throw new Error('Invalid email or password');
    if (!user.is_verified) throw new Error('Please verify your email before logging in');

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) throw new Error('Invalid email or password');

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET missing in environment');

    // Token expires in 7 days
    const token = jwt.sign(
      { userId: user.id, email: user.email }, 
      secret, 
      { expiresIn: '7d' }
    );

    return {
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        avatar_url: user.avatar_url,
      }
    };
  }
}