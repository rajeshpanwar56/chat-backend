import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../common/errors/AppError';
import { ErrorCodes } from '../../common/constants/error-codes';
import { AuthRepository } from './auth.repository';

export class AuthService {
  constructor(private readonly repository = new AuthRepository()) {}

  async register(input: { name: string; email: string; password: string }) {
    const existing = await this.repository.findByEmail(input.email);
    if (existing) throw new AppError(409, 'Email is already registered', ErrorCodes.CONFLICT);
    const password = await bcrypt.hash(input.password, 12);
    const user = await this.repository.create({ name: input.name, email: input.email, password });
    return { user: this.publicUser(user), token: this.sign(user.id, user.email) };
  }

  async login(input: { email: string; password: string }) {
    const user = await this.repository.findByEmail(input.email);
    if (!user || !user.isActive || !(await bcrypt.compare(input.password, user.password))) {
      throw new AppError(401, 'Invalid email or password', ErrorCodes.UNAUTHORIZED);
    }
    return { user: this.publicUser(user), token: this.sign(user.id, user.email) };
  }

  private sign(id: string, email: string): string {
    return jwt.sign({ sub: id, email }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
  }

  private publicUser(user: { id: string; name: string; email: string; avatar: string | null; isActive: boolean }) {
    return { id: user.id, name: user.name, email: user.email, avatar: user.avatar, isActive: user.isActive };
  }
}
