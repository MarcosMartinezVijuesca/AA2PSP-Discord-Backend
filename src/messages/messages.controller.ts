import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { CreateMessageDto, UpdateMessageDto } from './dto/message.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Messages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class MessagesController {
  constructor(private messagesService: MessagesService) {}

  @Post('channels/:channelId/messages')
  @ApiOperation({ summary: 'Send a message to a channel (must be channel member)' })
  create(
    @Param('channelId') channelId: string,
    @Body() dto: CreateMessageDto,
    @Request() req,
  ) {
    return this.messagesService.create(channelId, dto, req.user.id);
  }

  @Get('channels/:channelId/messages')
  @ApiOperation({ summary: 'Get all messages in a channel (must be channel member)' })
  findByChannel(@Param('channelId') channelId: string, @Request() req) {
    return this.messagesService.findByChannel(channelId, req.user.id);
  }

  @Patch('messages/:id')
  @ApiOperation({ summary: 'Edit a message (author only)' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateMessageDto,
    @Request() req,
  ) {
    return this.messagesService.update(id, dto, req.user.id);
  }

  @Delete('messages/:id')
  @ApiOperation({ summary: 'Delete a message (author or server owner)' })
  remove(@Param('id') id: string, @Request() req) {
    return this.messagesService.remove(id, req.user.id);
  }
}
