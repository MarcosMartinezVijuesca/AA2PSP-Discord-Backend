import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateMessageDto, UpdateMessageDto } from './dto/message.dto';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  private async assertChannelMember(channelId: string, userId: string) {
    const member = await this.prisma.channelMember.findUnique({
      where: { userId_channelId: { userId, channelId } },
    });
    if (!member)
      throw new ForbiddenException('You must be a member of the channel to send messages');
  }

  async create(channelId: string, dto: CreateMessageDto, authorId: string) {
    const channel = await this.prisma.channel.findUnique({ where: { id: channelId } });
    if (!channel) throw new NotFoundException('Channel not found');

    await this.assertChannelMember(channelId, authorId);

    return this.prisma.message.create({
      data: {
        content: dto.content,
        channelId,
        authorId,
      },
      include: {
        author: { select: { id: true, username: true, avatar: true } },
      },
    });
  }

  async findByChannel(channelId: string, userId: string) {
    await this.assertChannelMember(channelId, userId);

    return this.prisma.message.findMany({
      where: { channelId },
      include: {
        author: { select: { id: true, username: true, avatar: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async update(id: string, dto: UpdateMessageDto, userId: string) {
    const message = await this.prisma.message.findUnique({ where: { id } });
    if (!message) throw new NotFoundException('Message not found');
    if (message.authorId !== userId)
      throw new ForbiddenException('You can only edit your own messages');

    return this.prisma.message.update({
      where: { id },
      data: { content: dto.content, edited: true },
      include: {
        author: { select: { id: true, username: true, avatar: true } },
      },
    });
  }

  async remove(id: string, userId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id },
      include: {
        channel: { include: { server: true } },
      },
    });
    if (!message) throw new NotFoundException('Message not found');

    const isAuthor = message.authorId === userId;
    const isServerOwner = message.channel.server.ownerId === userId;

    if (!isAuthor && !isServerOwner)
      throw new ForbiddenException('You can only delete your own messages');

    await this.prisma.message.delete({ where: { id } });
    return { message: 'Message deleted successfully' };
  }
}
