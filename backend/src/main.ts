import 'dotenv/config';
import 'reflect-metadata';
import { Body, CanActivate, ConflictException, Controller, ExecutionContext, Get, Injectable, Module, Param, Post, Put, Req, UnauthorizedException, UseGuards, ValidationPipe } from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { IsInt, IsObject, IsString, IsUUID, MaxLength, Min, MinLength } from 'class-validator';
import { createHash, timingSafeEqual } from 'node:crypto';
import { Pool } from 'pg';
import jwt from 'jsonwebtoken';

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: true }, max: 5, idleTimeoutMillis: 30_000 });
const secret = () => { if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters'); return process.env.JWT_SECRET; };
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const LETTER_IDS = new Set(['riddle-letter','quiz-letter','sealed-letter','secret-heart-letter','story-letter','future-letter','shop-letter','code-letter']);
const PHOTO_IDS = new Set(['puzzle-photo','hidden-photo']);
const PURCHASE_IDS = new Set(['pink-heart','love-letter','memory-box','mystery-box','birthday-crown','golden-ticket']);
class RegisterDto { @IsUUID() userId!: string; @IsString() @MinLength(32) @MaxLength(128) recoverySecret!: string; }
class RecoverDto extends RegisterDto {}
class StateDto { @IsObject() state!: Record<string, unknown>; @IsString() @MaxLength(80) deviceId!: string; @IsInt() @Min(0) baseVersion!: number; }
class ProgressDto { @IsObject() fields!: Record<string, unknown>; }
type AuthedRequest = { headers: { authorization?: string }; userId: string };

@Injectable()
class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) throw new UnauthorizedException();
    try { req.userId = (jwt.verify(token, secret()) as jwt.JwtPayload).sub!; return true; }
    catch { throw new UnauthorizedException(); }
  }
}

@Controller('api/users')
class UsersController {
  @Post('register') async register(@Body() body: RegisterDto) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await client.query('INSERT INTO users(id,recovery_secret_hash) VALUES($1,$2) ON CONFLICT(id) DO NOTHING RETURNING id', [body.userId, hash(body.recoverySecret)]);
      if (!result.rowCount) {
        const found = await client.query('SELECT recovery_secret_hash FROM users WHERE id=$1', [body.userId]);
        const actual = Buffer.from(found.rows[0].recovery_secret_hash, 'hex'); const expected = Buffer.from(hash(body.recoverySecret), 'hex');
        if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw new ConflictException('Identity is already registered. Use recovery credentials.');
      }
      await client.query('INSERT INTO user_progress(user_id) VALUES($1) ON CONFLICT(user_id) DO NOTHING', [body.userId]);
      await client.query('COMMIT');
      const token = jwt.sign({}, secret(), { subject: body.userId, expiresIn: '30d', issuer: 'littleworld-api', audience: 'littleworld-app' });
      return { userId: body.userId, accessToken: token, tokenType: 'Bearer', expiresIn: 2_592_000 };
    } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  }
  @Post('recover') async recover(@Body() body: RecoverDto) { return this.register(body); }
  @Get('me') @UseGuards(AuthGuard) async me(@Req() req: AuthedRequest) {
    const { rows } = await pool.query('SELECT id,display_name,created_at,updated_at FROM users WHERE id=$1', [req.userId]);
    return rows[0] ?? (() => { throw new UnauthorizedException(); })();
  }
}

@Controller('api/health')
class HealthController {
  @Get() async check() {
    await pool.query('SELECT 1');
    return { status: 'ok' };
  }
}

@Controller('api/progress') @UseGuards(AuthGuard)
class ProgressController {
  @Get() async get(@Req() req: AuthedRequest) {
    const { rows } = await pool.query('SELECT state,version,total_xp,completed_missions,unlocked_rewards,updated_at FROM user_progress WHERE user_id=$1', [req.userId]);
    const r = rows[0]; return { state: r?.state ?? {}, version: Number(r?.version ?? 0), updatedAt: r?.updated_at ?? null, summary: { totalXp: r?.total_xp ?? 0, completedMissions: r?.completed_missions ?? 0, unlockedRewards: r?.unlocked_rewards ?? 0 } };
  }
  @Put() async put(@Req() req: AuthedRequest, @Body() body: StateDto) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const current = await client.query('SELECT state,version FROM user_progress WHERE user_id=$1 FOR UPDATE', [req.userId]);
      if (!current.rowCount) throw new UnauthorizedException();
      const old = current.rows[0].state as Record<string, unknown>;
      const merged = mergeState(old, body.state, body.baseVersion >= Number(current.rows[0].version));
      const missions = objectKeys(merged.missions).filter(id => /^(?:[1-9]|1[0-9]|2[0-3])$/.test(id));
      const letters = stringValues(merged.unlockedLetters).filter(id => LETTER_IDS.has(id)); const photos = stringValues(merged.unlockedPhotos).filter(id => PHOTO_IDS.has(id));
      const notes = arrayValues(merged.unlockedNotes).filter((id): id is number => typeof id === 'number' && Number.isInteger(id) && id >= 1 && id <= 23);
      const purchases = objectKeys(merged.purchases).filter(id => PURCHASE_IDS.has(id));
      const rewards = [...letters.map(id => `letter:${id}`), ...photos.map(id => `photo:${id}`), ...notes.map(id => `note:${id}`), ...purchases.map(id => `purchase:${id}`)];
      for (const id of missions) await client.query("INSERT INTO mission_progress(user_id,mission_id,status) VALUES($1,$2,'completed') ON CONFLICT(user_id,mission_id) DO NOTHING", [req.userId,id]);
      for (const id of rewards) await client.query('INSERT INTO user_rewards(user_id,reward_id,is_unlocked,unlocked_at) VALUES($1,$2,true,now()) ON CONFLICT(user_id,reward_id) DO UPDATE SET is_unlocked=true,unlocked_at=COALESCE(user_rewards.unlocked_at,now())', [req.userId,id]);
      for (const id of letters) await client.query('INSERT INTO revealed_letters(user_id,letter_id) VALUES($1,$2) ON CONFLICT(user_id,letter_id) DO NOTHING', [req.userId,id]);
      const xp = Math.min(2_147_483_647, Math.max(0, Math.trunc(Math.max(Number(old.xp)||0, Number(merged.xp)||0)))); merged.xp = xp;
      const updated = await client.query('UPDATE user_progress SET state=$2::jsonb,total_xp=$3,completed_missions=$4,unlocked_rewards=$5,version=version+1,last_active_at=now(),updated_at=now() WHERE user_id=$1 RETURNING version', [req.userId,JSON.stringify(merged),xp,missions.length,rewards.length]);
      await client.query("INSERT INTO user_activities(user_id,activity_type,activity_reference) VALUES($1,'sync',$2)", [req.userId,body.deviceId]);
      await client.query('COMMIT'); return { state: merged, version: Number(updated.rows[0].version) };
    } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  }
  @Post('reset') async reset(@Req() req: AuthedRequest) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM mission_progress WHERE user_id=$1', [req.userId]);
      await client.query('DELETE FROM user_rewards WHERE user_id=$1', [req.userId]);
      await client.query('DELETE FROM revealed_letters WHERE user_id=$1', [req.userId]);
      const { rows } = await client.query("UPDATE user_progress SET state='{}'::jsonb,total_xp=0,completed_missions=0,unlocked_rewards=0,version=version+1,last_active_at=now(),updated_at=now() WHERE user_id=$1 RETURNING version", [req.userId]);
      await client.query("INSERT INTO user_activities(user_id,activity_type) VALUES($1,'reset')", [req.userId]);
      await client.query('COMMIT'); return { version: Number(rows[0]?.version ?? 0) };
    } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  }
  @Put('fields') async updateFields(@Req() req: AuthedRequest, @Body() body: ProgressDto) {
    const allowed = new Set(['displayName']); const keys = Object.keys(body.fields);
    if (!keys.length || keys.some(key => !allowed.has(key))) throw new ConflictException('Only displayName can be updated here.');
    if (typeof body.fields.displayName !== 'string' || body.fields.displayName.length > 120) throw new ConflictException('Invalid displayName.');
    const { rows } = await pool.query('UPDATE users SET display_name=$2,updated_at=now() WHERE id=$1 RETURNING id,display_name,created_at,updated_at', [req.userId,body.fields.displayName]);
    return rows[0];
  }
}

@Controller('api/missions') @UseGuards(AuthGuard)
class MissionsController {
  @Get('progress') async list(@Req() req: AuthedRequest) { const { rows } = await pool.query("SELECT mission_id AS id,status,completed_at AS \"completedAt\" FROM mission_progress WHERE user_id=$1 AND status='completed' ORDER BY completed_at", [req.userId]); return rows; }
  @Post(':missionId/complete') async complete(@Req() req: AuthedRequest, @Param('missionId') id: string) {
    if (!/^(?:[1-9]|1[0-9]|2[0-3])$/.test(id)) throw new ConflictException('Invalid mission id.');
    const { rows } = await pool.query("INSERT INTO mission_progress(user_id,mission_id,status) VALUES($1,$2,'completed') ON CONFLICT(user_id,mission_id) DO NOTHING RETURNING mission_id", [req.userId,id]);
    return { missionId: id, completed: true, firstCompletion: rows.length === 1 };
  }
}
@Controller('api/rewards') @UseGuards(AuthGuard)
class RewardsController {
  @Get() async list(@Req() req: AuthedRequest) { const { rows } = await pool.query('SELECT reward_id AS id,is_unlocked AS "isUnlocked",unlocked_at AS "unlockedAt" FROM user_rewards WHERE user_id=$1 AND is_unlocked=true ORDER BY unlocked_at', [req.userId]); return rows; }
  @Post(':rewardId/unlock') async unlock(@Req() req: AuthedRequest, @Param('rewardId') id: string) {
    const valid = /^(?:letter|photo):[a-z0-9-]+$/.test(id) && (id.startsWith('letter:') ? LETTER_IDS.has(id.slice(7)) : PHOTO_IDS.has(id.slice(6)))
      || /^note:(?:[1-9]|1[0-9]|2[0-3])$/.test(id) || /^purchase:[a-z-]+$/.test(id) && PURCHASE_IDS.has(id.slice(9));
    if (!valid) throw new ConflictException('Invalid reward id.');
    const { rows } = await pool.query('INSERT INTO user_rewards(user_id,reward_id,is_unlocked,unlocked_at) VALUES($1,$2,true,now()) ON CONFLICT(user_id,reward_id) DO UPDATE SET is_unlocked=true,unlocked_at=COALESCE(user_rewards.unlocked_at,now()) RETURNING reward_id,unlocked_at', [req.userId,id]);
    return { rewardId: rows[0].reward_id, unlocked: true, unlockedAt: rows[0].unlocked_at };
  }
}
@Controller('api/letters') @UseGuards(AuthGuard)
class LettersController {
  @Get('revealed') async list(@Req() req: AuthedRequest) { const { rows } = await pool.query('SELECT letter_id AS id,revealed_at AS "revealedAt" FROM revealed_letters WHERE user_id=$1 ORDER BY revealed_at', [req.userId]); return rows; }
  @Post(':letterId/reveal') async reveal(@Req() req: AuthedRequest, @Param('letterId') id: string) {
    if (!LETTER_IDS.has(id)) throw new ConflictException('Invalid letter id.');
    const { rows } = await pool.query('INSERT INTO revealed_letters(user_id,letter_id) VALUES($1,$2) ON CONFLICT(user_id,letter_id) DO NOTHING RETURNING letter_id', [req.userId,id]);
    return { letterId: id, revealed: true, firstReveal: rows.length === 1 };
  }
}

function isObject(value: unknown): value is Record<string, unknown> { return !!value && typeof value === 'object' && !Array.isArray(value); }
function objectKeys(value: unknown): string[] { return isObject(value) ? Object.keys(value) : []; }
function arrayValues(value: unknown): Array<string | number> { return Array.isArray(value) ? value.filter((item): item is string | number => typeof item === 'string' || typeof item === 'number') : []; }
function stringValues(value: unknown): string[] { return arrayValues(value).filter((item): item is string => typeof item === 'string'); }
function mergeState(old: Record<string, unknown>, incoming: Record<string, unknown>, acceptMutable: boolean) {
  const merged: Record<string, unknown> = acceptMutable ? { ...old, ...incoming } : { ...incoming, ...old };
  for (const key of ['missions','achievements','purchases','bags','games']) {
    const a = isObject(old[key]) ? old[key] as Record<string, unknown> : {}; const b = isObject(incoming[key]) ? incoming[key] as Record<string, unknown> : {};
    merged[key] = acceptMutable ? { ...a, ...b } : { ...b, ...a };
    if (key === 'missions' || key === 'achievements') for (const id of Object.keys(a)) if (id in b) (merged[key] as Record<string, unknown>)[id] = Math.max(Number(a[id])||0, Number(b[id])||0);
  }
  for (const key of ['unlockedLetters','unlockedPhotos','unlockedNotes','rewardedGames','museumVisited','timelineSeen']) merged[key] = [...new Set([...arrayValues(old[key]), ...arrayValues(incoming[key])])];
  if (!acceptMutable) for (const key of ['bucket','bucketTop','dreamDate','adventure','dailyClaimed','perfectQuiz','secretCracked','smiles']) merged[key] = old[key] ?? incoming[key];
  merged.xp = Math.max(Number(old.xp)||0, Number(incoming.xp)||0); merged.coins = Math.max(Number(old.coins)||0, Number(incoming.coins)||0);
  return merged;
}

@Module({ imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 90 }])], controllers: [HealthController, UsersController, ProgressController, MissionsController, RewardsController, LettersController], providers: [AuthGuard, { provide: APP_GUARD, useClass: ThrottlerGuard }] }) class AppModule {}
async function bootstrap() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required'); secret();
  const app = await NestFactory.create(AppModule); app.setGlobalPrefix(''); app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.enableCors({ origin: (process.env.CORS_ORIGIN ?? '').split(',').filter(Boolean), methods: ['GET','POST','PUT','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] });
  app.use(require('helmet')()); await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
}
bootstrap().catch(error => { console.error('API startup failed'); process.exitCode = 1; });
