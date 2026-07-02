import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/AppError';

export class AuthController {
  constructor(private readonly authService = new AuthService()) {}

  private setCookies(res: Response, refreshToken: string) {
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
  }

  register = asyncHandler(async (req: Request, res: Response) => {
    const { email, password, role } = req.body;
    const result = await this.authService.register(email, password, role);
    this.setCookies(res, result.refreshToken);
    res.status(201).json({
      user: result.user,
      accessToken: result.accessToken
    });
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await this.authService.login(email, password);
    this.setCookies(res, result.refreshToken);
    res.status(200).json({
      user: result.user,
      accessToken: result.accessToken
    });
  });

  refresh = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) {
      throw new AppError(401, 'Refresh token not found');
    }
    const decoded = this.authService.verifyRefreshToken(refreshToken);
    const tokens = this.authService.generateTokenPair(decoded.userId, decoded.role);
    this.setCookies(res, tokens.refreshToken);
    res.status(200).json({ accessToken: tokens.accessToken });
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    res.clearCookie('refreshToken');
    res.status(200).json({ message: 'Logged out successfully' });
  });
}
