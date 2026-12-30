import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';

const INVITATION_LIFETIME_MS = 24 * 60 * 60 * 1000;
const CODE_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const codeHash = (code: string) => createHash('sha256').update(code).digest('hex');

@Injectable()
export class CouplesService {
  constructor(private readonly prisma: PrismaService) {}

  async createInvitation(userId: string, name?: string) {
    const coupleName = name?.trim();
    if (coupleName !== undefined && (coupleName.length < 1 || coupleName.length > 120)) throw new ConflictException('Couple name must contain 1–120 characters.');
    const inviteCode = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + INVITATION_LIFETIME_MS);

    try {
      return await this.prisma.$transaction(async tx => {
        const membership = await tx.coupleMembership.findUnique({ where: { userId }, include: { couple: true } });
        let couple;
        if (membership) {
          if (membership.role !== 'owner' || membership.couple.createdById !== userId) throw new ConflictException('This user already belongs to a couple.');
          const memberCount = await tx.coupleMembership.count({ where: { coupleId: membership.coupleId } });
          if (memberCount >= 2) throw new ConflictException('This couple already has two members.');
          await tx.coupleInvitation.updateMany({ where: { coupleId: membership.coupleId, acceptedAt: null, revokedAt: null }, data: { revokedAt: new Date() } });
          couple = membership.couple;
        } else {
          if (!coupleName) throw new ConflictException('Couple name is required.');
          couple = await tx.couple.create({ data: { name: coupleName, createdById: userId } });
          await tx.coupleMembership.create({ data: { coupleId: couple.id, userId, role: 'owner' } });
        }
        await tx.coupleInvitation.create({ data: { coupleId: couple.id, createdByUserId: userId, codeHash: codeHash(inviteCode), expiresAt } });
        return { coupleId: couple.id, name: couple.name, inviteCode, expiresAt };
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      if (this.isUniqueViolation(error)) throw new ConflictException('This user already belongs to a couple.');
      throw error;
    }
  }

  async acceptInvitation(userId: string, inviteCode: string) {
    if (!CODE_PATTERN.test(inviteCode)) throw new NotFoundException('Invitation is invalid or expired.');
    const digest = codeHash(inviteCode);
    try {
      return await this.prisma.$transaction(async tx => {
        const invitation = await tx.coupleInvitation.findUnique({ where: { codeHash: digest } });
        if (!invitation || invitation.acceptedAt || invitation.revokedAt || invitation.expiresAt <= new Date()) {
          throw new NotFoundException('Invitation is invalid or expired.');
        }
        if (invitation.createdByUserId === userId) throw new ConflictException('The invitation creator cannot accept their own invitation.');

        const existingMembership = await tx.coupleMembership.findUnique({ where: { userId }, select: { coupleId: true } });
        if (existingMembership) {
          // Both partners may have created a couple. One still waiting alone is replaced by the partner's.
          const ownCount = await tx.coupleMembership.count({ where: { coupleId: existingMembership.coupleId } });
          if (existingMembership.coupleId === invitation.coupleId || ownCount !== 1) throw new ConflictException('This user already belongs to a couple.');
        }
        const memberCount = await tx.coupleMembership.count({ where: { coupleId: invitation.coupleId } });
        if (memberCount >= 2) throw new ConflictException('This couple already has two members.');

        const claimed = await tx.coupleInvitation.updateMany({
          where: { id: invitation.id, acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } },
          data: { acceptedAt: new Date(), acceptedByUserId: userId },
        });
        if (claimed.count !== 1) throw new NotFoundException('Invitation is invalid or expired.');
        // Cascades to the old membership and its invitations, so the user's own code stops working.
        if (existingMembership) await tx.couple.delete({ where: { id: existingMembership.coupleId } });
        await tx.coupleMembership.create({ data: { coupleId: invitation.coupleId, userId, role: 'member' } });
        const couple = await tx.couple.findUniqueOrThrow({
          where: { id: invitation.coupleId },
          select: { id: true, name: true, createdAt: true, memberships: { select: { user: { select: { id: true, displayName: true } } }, orderBy: { createdAt: 'asc' } } },
        });
        return this.toCurrentCouple(couple);
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ConflictException || error instanceof NotFoundException) throw error;
      if (this.isUniqueViolation(error) || this.isSerializationFailure(error)) throw new ConflictException('The invitation could not be accepted. Check membership and try again.');
      throw error;
    }
  }

  async current(userId: string) {
    const membership = await this.prisma.coupleMembership.findUnique({
      where: { userId },
      select: { couple: { select: { id: true, name: true, createdAt: true, memberships: { select: { user: { select: { id: true, displayName: true } } }, orderBy: { createdAt: 'asc' } } } } },
    });
    return membership ? this.toCurrentCouple(membership.couple) : { couple: null };
  }

  private toCurrentCouple(couple: { id: string; name: string; createdAt: Date; memberships: { user: { id: string; displayName: string | null } }[] }) {
    return { couple: { id: couple.id, name: couple.name, createdAt: couple.createdAt, members: couple.memberships.map(({ user }) => ({ userId: user.id, displayName: user.displayName })) } };
  }

  private isUniqueViolation(error: unknown) { return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'; }
  /** Two partners joining each other at once can also deadlock (40P01), which Prisma reports without a code. */
  private isSerializationFailure(error: unknown) {
    return (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034')
      || (error instanceof Prisma.PrismaClientUnknownRequestError && error.message.includes('40P01'));
  }
}
