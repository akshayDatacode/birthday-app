import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

export type AuthedRequest = { headers: { authorization?: string }; userId: string };

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) throw new UnauthorizedException();
    try {
      const key = process.env.JWT_SECRET;
      if (!key || key.length < 32) throw new Error('JWT configuration is invalid');
      const payload = jwt.verify(token, key, { issuer: 'littleworld-api', audience: 'littleworld-app' }) as jwt.JwtPayload;
      if (typeof payload.sub !== 'string' || !payload.sub) throw new Error('JWT subject is missing');
      req.userId = payload.sub;
      return true;
    } catch { throw new UnauthorizedException(); }
  }
}
