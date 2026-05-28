import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateServerDto, UpdateServerDto } from './dto/server.dto';

@Injectable()
export class ServersService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateServerDto, ownerId: string) {
    const server = await this.prisma.server.create({
      data: {
        ...dto,
        ownerId,
        members: {
          create: { userId: ownerId },
        },
      },
      include: {
        owner: { select: { id: true, username: true } },
        _count: { select: { members: true, channels: true } },
      },
    });
    return server;
  }

  async findAll() {
    return this.prisma.server.findMany({
      include: {
        owner: { select: { id: true, username: true } },
        _count: { select: { members: true, channels: true } },
      },
    });
  }

  async findOne(id: string) {
    const server = await this.prisma.server.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, username: true } },
        channels: true,
        _count: { select: { members: true } },
      },
    });
    if (!server) throw new NotFoundException(`Server #${id} not found`);
    return server;
  }

  async findMyServers(userId: string) {
    return this.prisma.server.findMany({
      where: {
        members: { some: { userId } },
      },
      include: {
        owner: { select: { id: true, username: true } },
        _count: { select: { members: true, channels: true } },
      },
    });
  }

  async update(id: string, dto: UpdateServerDto, userId: string) {
    const server = await this.findOne(id);
    if (server.ownerId !== userId)
      throw new ForbiddenException('Only the server owner can update it');

    return this.prisma.server.update({
      where: { id },
      data: dto,
      include: {
        owner: { select: { id: true, username: true } },
      },
    });
  }

  async remove(id: string, userId: string) {
    const server = await this.findOne(id);
    if (server.ownerId !== userId)
      throw new ForbiddenException('Only the server owner can delete it');

    await this.prisma.server.delete({ where: { id } });
    return { message: 'Server deleted successfully' };
  }

  async join(id: string, userId: string) {
    await this.findOne(id);
    const existing = await this.prisma.serverMember.findUnique({
      where: { userId_serverId: { userId, serverId: id } },
    });
    if (existing) throw new ConflictException('Already a member of this server');

    await this.prisma.serverMember.create({ data: { userId, serverId: id } });
    return { message: 'Joined server successfully' };
  }

  async leave(id: string, userId: string) {
    const server = await this.findOne(id);
    if (server.ownerId === userId)
      throw new ForbiddenException('Owner cannot leave their own server. Transfer or delete it instead.');

    const member = await this.prisma.serverMember.findUnique({
      where: { userId_serverId: { userId, serverId: id } },
    });
    if (!member) throw new NotFoundException('You are not a member of this server');

    await this.prisma.serverMember.delete({
      where: { userId_serverId: { userId, serverId: id } },
    });
    return { message: 'Left server successfully' };
  }

  async getMembers(id: string) {
    await this.findOne(id);
    return this.prisma.serverMember.findMany({
      where: { serverId: id },
      include: {
        user: { select: { id: true, username: true, avatar: true } },
      },
    });
  }
}
