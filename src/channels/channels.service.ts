import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateChannelDto, UpdateChannelDto } from './dto/channel.dto';

@Injectable()
export class ChannelsService {
  constructor(private prisma: PrismaService) {}

  private async assertServerMember(serverId: string, userId: string) {
    const member = await this.prisma.serverMember.findUnique({
      where: { userId_serverId: { userId, serverId } },
    });
    if (!member)
      throw new ForbiddenException('You must be a member of the server');
    return member;
  }

  private async assertServerOwner(serverId: string, userId: string) {
    const server = await this.prisma.server.findUnique({ where: { id: serverId } });
    if (!server) throw new NotFoundException('Server not found');
    if (server.ownerId !== userId)
      throw new ForbiddenException('Only the server owner can perform this action');
  }

  async create(serverId: string, dto: CreateChannelDto, userId: string) {
    await this.assertServerOwner(serverId, userId);

    return this.prisma.channel.create({
      data: {
        ...dto,
        serverId,
        members: { create: { userId } },
      },
      include: {
        server: { select: { id: true, name: true } },
      },
    });
  }

  async findByServer(serverId: string) {
    const server = await this.prisma.server.findUnique({ where: { id: serverId } });
    if (!server) throw new NotFoundException('Server not found');

    return this.prisma.channel.findMany({
      where: { serverId },
      include: { _count: { select: { members: true, messages: true } } },
    });
  }

  async findOne(id: string) {
    const channel = await this.prisma.channel.findUnique({
      where: { id },
      include: {
        server: { select: { id: true, name: true } },
        _count: { select: { members: true, messages: true } },
      },
    });
    if (!channel) throw new NotFoundException(`Channel #${id} not found`);
    return channel;
  }

  async update(id: string, dto: UpdateChannelDto, userId: string) {
    const channel = await this.findOne(id);
    await this.assertServerOwner(channel.serverId, userId);

    return this.prisma.channel.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string, userId: string) {
    const channel = await this.findOne(id);
    await this.assertServerOwner(channel.serverId, userId);

    await this.prisma.channel.delete({ where: { id } });
    return { message: 'Channel deleted successfully' };
  }

  async join(id: string, userId: string) {
    const channel = await this.findOne(id);
    await this.assertServerMember(channel.serverId, userId);

    const existing = await this.prisma.channelMember.findUnique({
      where: { userId_channelId: { userId, channelId: id } },
    });
    if (existing) throw new ConflictException('Already a member of this channel');

    await this.prisma.channelMember.create({ data: { userId, channelId: id } });
    return { message: 'Joined channel successfully' };
  }

  async leave(id: string, userId: string) {
    const member = await this.prisma.channelMember.findUnique({
      where: { userId_channelId: { userId, channelId: id } },
    });
    if (!member) throw new NotFoundException('You are not a member of this channel');

    await this.prisma.channelMember.delete({
      where: { userId_channelId: { userId, channelId: id } },
    });
    return { message: 'Left channel successfully' };
  }

  async getMembers(id: string) {
    await this.findOne(id);
    return this.prisma.channelMember.findMany({
      where: { channelId: id },
      include: {
        user: { select: { id: true, username: true, avatar: true } },
      },
    });
  }
}
