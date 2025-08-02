import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { createClient } from 'redis';
import { v4 as uuidv4 } from 'uuid';
import { SignJWT, generateKeyPair, exportJWK } from 'jose';
import { serve } from '@hono/node-server';

// Hono インスタンス作成 & ミドルウェア
const app = new Hono();
app.use('*', cors());

// Redis クライアント
const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';
const redis = createClient({ url: redisUrl });
await redis.connect();

// RSA キー生成・JWK をキャッシュ
const { publicKey, privateKey } = await generateKeyPair('RS256');
const jwk = await exportJWK(publicKey);
jwk.kid = '1';
const jwks = { keys: [jwk] };

// 1) 認可エンドポイント
app.get('/authorize', async c => {
  console.log('[Server] URL →', c.req.url);

  const { response_type, client_id, redirect_uri, state, nonce } = c.req.query();

  console.log({ response_type, client_id, redirect_uri, state, nonce });

  return c.html(`
    <form method="post" action="/authorize">
      <input name="username" placeholder="Username" />
      <input name="password" type="password" placeholder="Password" />
      <input type="hidden" name="response_type" value="${response_type}" />
      <input type="hidden" name="client_id" value="${client_id}" />
      <input type="hidden" name="redirect_uri" value="${redirect_uri}" />
      <input type="hidden" name="state" value="${state}" />
      <input type="hidden" name="nonce" value="${nonce}" />
      <button type="submit">Login</button>
    </form>
  `);
});

// 2) 認可コード生成
app.post('/authorize', async c => {
  const { username, password, response_type, client_id, redirect_uri, state, nonce } = await c.req.parseBody();
  if (password !== 'password') return c.text('Unauthorized', 401);
  const code = uuidv4();
  await redis.set(
    `code:${code}`,
    JSON.stringify({ client_id, redirect_uri, state, nonce, username }),
    { EX: 300 }
  );
  return c.redirect(`${redirect_uri}?code=${code}&state=${state}`);
});

// 3) トークン発行
app.post('/token', async c => {
  const { grant_type, code, redirect_uri, client_id } = await c.req.json();

  if (grant_type !== 'authorization_code') return c.json({ error: 'unsupported_grant_type' }, 400);
  const raw = await redis.get(`code:${code}`);
  if (!raw) return c.json({ error: 'invalid_grant' }, 400);

  const { client_id: cid, redirect_uri: ru, state, nonce, username } = JSON.parse(raw);
  if (cid !== client_id || ru !== redirect_uri) return c.json({ error: 'invalid_grant' }, 400);

  await redis.del(`code:${code}`);

  const id_token = await new SignJWT({ sub: username, aud: client_id, nonce, name: username })
    .setProtectedHeader({ alg: 'RS256', kid: '1' })
    .setIssuedAt()
    .setIssuer('http://localhost:3000')
    .setExpirationTime('2h')
    .sign(privateKey);

  return c.json({ access_token: code, id_token, token_type: 'Bearer' });
});

// 4) JWKS エンドポイント
app.get('/jwks.json', c => c.json(jwks));

// Node.js の HTTP サーバーで Hono を動かす
serve(app, () => {
  console.log('OIDC server listening at http://localhost:3000');
});