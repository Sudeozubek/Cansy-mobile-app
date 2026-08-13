import fp from 'fastify-plugin';
import jwt from '@fastify/jwt';
import type { ApiEnv } from '@cansy/config';

export interface AccessTokenPayload {
  sub: string;
  email: string;
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: AccessTokenPayload;
    user: AccessTokenPayload;
  }
}

export default fp<{ env: ApiEnv }>(async (app, opts) => {
  await app.register(jwt, {
    secret: opts.env.JWT_SECRET,
    sign: {
      expiresIn: opts.env.JWT_ACCESS_EXPIRES_IN,
    },
  });
});
