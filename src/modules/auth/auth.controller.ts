import { Request, Response } from 'express';
import { successResponse } from '../../common/utils/response';
import { AuthService } from './auth.service';

export class AuthController {
  constructor(private readonly service = new AuthService()) {}
  register = async (req: Request, res: Response) =>
    successResponse(res, 201, 'Registration successful', await this.service.register(req.body));
  login = async (req: Request, res: Response) =>
    successResponse(res, 200, 'Login successful', await this.service.login(req.body));
}
