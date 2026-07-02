import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/userRepository';
import { AppError } from '../utils/AppError';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  constructor(private readonly userRepository = new UserRepository()) {}

  async register(email: string, password: string, role: string = 'USER') {
    const existingUser = await this.userRepository.findByEmail(email);

    if (existingUser) {
      throw new AppError(409, 'Email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await this.userRepository.create({ email, passwordHash, role });

    const tokens = this.generateTokenPair(user.id, user.role);

    return {
      user: { id: user.id, email: user.email, role: user.role },
      ...tokens
    };
  }

  async login(email: string, password: string) {
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      throw new AppError(401, 'Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError(401, 'Invalid credentials');
    }

    const tokens = this.generateTokenPair(user.id, user.role);

    return {
      user: { id: user.id, email: user.email, role: user.role },
      ...tokens
    };
  }

  verifyRefreshToken(token: string): { userId: number; role: string } {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) {
      throw new AppError(500, 'JWT refresh secret is not configured');
    }
    try {
      return jwt.verify(token, secret) as { userId: number; role: string };
    } catch (error) {
      throw new AppError(401, 'Invalid or expired refresh token');
    }
  }

  generateTokenPair(userId: number, role: string): TokenPair {
    const secret = process.env.JWT_SECRET;
    const refreshSecret = process.env.JWT_REFRESH_SECRET;

    if (!secret || !refreshSecret) {
      throw new AppError(500, 'JWT secrets are not configured');
    }

    const accessToken = jwt.sign({ userId, role }, secret, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ userId, role }, refreshSecret, { expiresIn: '7d' });

    return { accessToken, refreshToken };
  }
}
