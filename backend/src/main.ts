import 'dotenv/config';
import 'reflect-metadata';
import { Body, ConflictException, Controller, Get, HttpCode, Module, Param, Post, Put, Req, UnauthorizedException, UseGuards, ValidationPipe } from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import { Throttle, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { IsInt, IsObject, IsOptional, IsString, IsUUID, MaxLength, Min, MinLength } from 'class-validator';
import { createHash, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Pool } from 'pg';
import * as jwt from 'jsonwebtoken';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiProperty, ApiTags, DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { arrayValues, isChallengeRecord, isObject, mergeState, objectKeys, stringValues } from './merge';
import { CouplesService } from './couples.service';
import { PrismaService } from './prisma.service';
import { AuthGuard, AuthedRequest } from './auth.guard';

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: true }, max: 5, idleTimeoutMillis: 30_000 });
const secret = () => { if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters'); return process.env.JWT_SECRET; };
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const scrypt = promisify(scryptCallback);
const passwordHash = async (password: string) => {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, 64) as Buffer;
  return `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
};
const verifyPassword = async (password: string, encoded: string) => {
  const [algorithm, saltHex, keyHex] = encoded.split('$');
  if (algorithm !== 'scrypt' || !/^[a-f0-9]{32}$/i.test(saltHex ?? '') || !/^[a-f0-9]{128}$/i.test(keyHex ?? '')) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length) as Buffer;
  return timingSafeEqual(actual, expected);
};
const normalizePhone = (phone: string) => phone.replace(/[\s().-]/g, '');
const accessTokenFor = (userId: string) => jwt.sign({}, secret(), { subject: userId, expiresIn: '30d', issuer: 'littleworld-api', audience: 'littleworld-app' });
const LETTER_IDS = new Set(['riddle-letter','quiz-letter','sealed-letter','secret-heart-letter','story-letter','future-letter','shop-letter','code-letter']);
const PHOTO_IDS = new Set(['puzzle-photo','hidden-photo']);
const PURCHASE_IDS = new Set(['pink-heart','love-letter','memory-box','mystery-box','birthday-crown','golden-ticket']);
class RegisterDto { @IsUUID() userId!: string; @IsString() @MinLength(32) @MaxLength(128) recoverySecret!: string; }
class RecoverDto extends RegisterDto {}
class PhonePasswordDto {
  @ApiProperty({ example: '+14155552671', description: 'Phone in international E.164 form; common punctuation is accepted.' })
  @IsString() @MinLength(8) @MaxLength(32) phoneNumber!: string;
  @ApiProperty({ minLength: 12, maxLength: 128, example: 'a-long-example-password' })
  @IsString() @MinLength(12) @MaxLength(128) password!: string;
}
class CreateCoupleInvitationDto {
  @ApiProperty({ required: false, minLength: 1, maxLength: 120, example: 'Su + Buggu' })
  @IsOptional() @IsString() @MinLength(1) @MaxLength(120) name?: string;
}
class AcceptCoupleInvitationDto {
  @ApiProperty({ minLength: 43, maxLength: 43, example: 'sample-base64url-invitation-code-value-here00000000' })
  @IsString() @MinLength(43) @MaxLength(43) inviteCode!: string;
}
class TokenResponseDto {
  @ApiProperty({ format: 'uuid' }) userId!: string;
  @ApiProperty() accessToken!: string;
  @ApiProperty({ example: 'Bearer' }) tokenType!: string;
  @ApiProperty({ example: 2592000 }) expiresIn!: number;
}
class CoupleInvitationResponseDto {
  @ApiProperty({ format: 'uuid' }) coupleId!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ minLength: 43, maxLength: 43 }) inviteCode!: string;
  @ApiProperty({ format: 'date-time' }) expiresAt!: Date;
}
class CoupleMemberResponseDto {
  @ApiProperty({ format: 'uuid' }) userId!: string;
  @ApiProperty({ nullable: true }) displayName!: string | null;
}
class CurrentCoupleResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ format: 'date-time' }) createdAt!: Date;
  @ApiProperty({ type: [CoupleMemberResponseDto] }) members!: CoupleMemberResponseDto[];
}
class CoupleEnvelopeResponseDto {
  @ApiProperty({ type: CurrentCoupleResponseDto, nullable: true }) couple!: CurrentCoupleResponseDto | null;
}
class StateDto { @IsObject() state!: Record<string, unknown>; @IsString() @MaxLength(80) deviceId!: string; @IsInt() @Min(0) baseVersion!: number; }
class ProgressDto { @IsObject() fields!: Record<string, unknown>; }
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
      const token = accessTokenFor(body.userId);
      return { userId: body.userId, accessToken: token, tokenType: 'Bearer', expiresIn: 2_592_000 };
    } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  }
  @Post('recover') async recover(@Body() body: RecoverDto) { return this.register(body); }
  @Get('me') @UseGuards(AuthGuard) async me(@Req() req: AuthedRequest) {
    const { rows } = await pool.query('SELECT id,display_name,created_at,updated_at FROM users WHERE id=$1', [req.userId]);
    return rows[0] ?? (() => { throw new UnauthorizedException(); })();
  }
}

@Controller('api/auth')
@ApiTags('authentication')
class PhonePasswordAuthController {
  @Throttle({ default: { limit: 8, ttl: 60_000 } })
  @ApiOperation({ summary: 'Create a phone/password account' })
  @ApiCreatedResponse({ type: TokenResponseDto, description: 'Account created and access token issued.' })
  @Post('register') async register(@Body() body: PhonePasswordDto) {
    const phoneNumber = normalizePhone(body.phoneNumber);
    if (!/^\+[1-9]\d{7,14}$/.test(phoneNumber)) throw new ConflictException('Phone number must use international E.164 format.');
    const encodedPassword = await passwordHash(body.password);
    const client = await pool.connect();
    const userId = randomUUID();
    try {
      await client.query('BEGIN');
      await client.query('INSERT INTO users(id,phone_number,password_hash) VALUES($1,$2,$3)', [userId, phoneNumber, encodedPassword]);
      await client.query('INSERT INTO user_progress(user_id) VALUES($1)', [userId]);
      await client.query('COMMIT');
      return { userId, accessToken: accessTokenFor(userId), tokenType: 'Bearer', expiresIn: 2_592_000 };
    } catch (error) {
      await client.query('ROLLBACK');
      if ((error as { code?: string }).code === '23505') throw new ConflictException('An account with this phone number already exists.');
      throw error;
    } finally { client.release(); }
  }

  @Throttle({ default: { limit: 8, ttl: 60_000 } })
  @HttpCode(200)
  @ApiOperation({ summary: 'Log in with a phone number and password' })
  @ApiOkResponse({ type: TokenResponseDto, description: 'Access token issued.' })
  @Post('login') async login(@Body() body: PhonePasswordDto) {
    const phoneNumber = normalizePhone(body.phoneNumber);
    if (!/^\+[1-9]\d{7,14}$/.test(phoneNumber)) throw new UnauthorizedException('Invalid phone number or password.');
    const { rows } = await pool.query('SELECT id,password_hash FROM users WHERE phone_number=$1', [phoneNumber]);
    const row = rows[0];
    if (!row?.password_hash || !(await verifyPassword(body.password, row.password_hash))) throw new UnauthorizedException('Invalid phone number or password.');
    return { userId: row.id, accessToken: accessTokenFor(row.id), tokenType: 'Bearer', expiresIn: 2_592_000 };
  }
}

@Controller('api/couples')
@UseGuards(AuthGuard)
@ApiTags('couples')
@ApiBearerAuth('access-token')
class CouplesController {
  constructor(private readonly couples: CouplesService) {}

  @Post('invitations')
  @Throttle({ default: { limit: 8, ttl: 60_000 } })
  @ApiOperation({ summary: 'Create or rotate the current user’s couple invitation' })
  @ApiBody({ type: CreateCoupleInvitationDto })
  @ApiCreatedResponse({ type: CoupleInvitationResponseDto, description: 'Couple and invitation created. The raw invite code is only returned here.' })
  async createInvitation(@Req() req: AuthedRequest, @Body() body: CreateCoupleInvitationDto) {
    return this.couples.createInvitation(req.userId, body.name);
  }

  @Post('invitations/accept')
  @Throttle({ default: { limit: 8, ttl: 60_000 } })
  @HttpCode(200)
  @ApiOperation({ summary: 'Accept an invitation as the authenticated user' })
  @ApiBody({ type: AcceptCoupleInvitationDto })
  @ApiOkResponse({ type: CoupleEnvelopeResponseDto, description: 'Current couple and both member profiles.' })
  async acceptInvitation(@Req() req: AuthedRequest, @Body() body: AcceptCoupleInvitationDto) {
    return this.couples.acceptInvitation(req.userId, body.inviteCode);
  }

  @Get('current')
  @ApiOperation({ summary: 'Get the authenticated user’s couple, if paired' })
  @ApiOkResponse({ type: CoupleEnvelopeResponseDto, description: 'Couple and members, or { couple: null } for an unpaired user.' })
  async current(@Req() req: AuthedRequest) { return this.couples.current(req.userId); }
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
      for (const [date, r] of Object.entries(isObject(merged.challengeLog) ? merged.challengeLog : {})) {
        if (isChallengeRecord(date, r)) await client.query("INSERT INTO user_challenge_progress(user_id,challenge_id,challenge_date,status,submission_text,completed_at) VALUES($1,$2,$3,'completed',$4,to_timestamp($5::double precision/1000)) ON CONFLICT(user_id,challenge_id,challenge_date) DO NOTHING", [req.userId,r.challengeId,date,r.text ?? null,r.completedAt]);
      }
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
      await client.query('DELETE FROM user_challenge_progress WHERE user_id=$1', [req.userId]);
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
@Controller('api/challenges') @UseGuards(AuthGuard)
class ChallengesController {
  // Completion itself goes through PUT /api/progress, so offline retries stay idempotent in one place.
  @Get('history') async history(@Req() req: AuthedRequest) {
    const { rows } = await pool.query('SELECT challenge_id AS "challengeId",to_char(challenge_date,\'YYYY-MM-DD\') AS date,status,submission_text AS "submissionText",completed_at AS "completedAt" FROM user_challenge_progress WHERE user_id=$1 ORDER BY challenge_date DESC LIMIT 400', [req.userId]);
    return rows;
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

@Module({ imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 90 }])], controllers: [HealthController, UsersController, PhonePasswordAuthController, CouplesController, ProgressController, MissionsController, RewardsController, LettersController, ChallengesController], providers: [AuthGuard, CouplesService, PrismaService, { provide: APP_GUARD, useClass: ThrottlerGuard }] }) class AppModule {}
async function bootstrap() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required'); secret();
  const app = await NestFactory.create<NestExpressApplication>(AppModule); app.setGlobalPrefix('');
  // the synced state grows by one challenge record a day
  app.useBodyParser('json', { limit: '1mb' });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  // Temporary development bypass: reflect any requesting origin in every environment.
  app.enableCors({ origin: true, methods: ['GET','POST','PUT','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] });
  app.use(require('helmet')());
  const openApiConfig = new DocumentBuilder().setTitle('A Little World API').setDescription('Authentication, couple pairing, and existing app APIs.').setVersion('1.0.0').addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'access-token').build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, openApiConfig));
  await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
}
bootstrap().catch(error => { console.error('API startup failed'); process.exitCode = 1; });
