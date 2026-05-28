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
import { ChannelsService } from './channels.service';
import { CreateChannelDto, UpdateChannelDto } from './dto/channel.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Channels')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class ChannelsController {
  constructor(private channelsService: ChannelsService) {}

  // Nested under servers
  @Post('servers/:serverId/channels')
  @ApiOperation({ summary: 'Create a channel in a server (owner only)' })
  create(
    @Param('serverId') serverId: string,
    @Body() dto: CreateChannelDto,
    @Request() req,
  ) {
    return this.channelsService.create(serverId, dto, req.user.id);
  }

  @Get('servers/:serverId/channels')
  @ApiOperation({ summary: 'Get all channels of a server' })
  findByServer(@Param('serverId') serverId: string) {
    return this.channelsService.findByServer(serverId);
  }

  // Standalone channel routes
  @Get('channels/:id')
  @ApiOperation({ summary: 'Get channel by ID' })
  findOne(@Param('id') id: string) {
    return this.channelsService.findOne(id);
  }

  @Patch('channels/:id')
  @ApiOperation({ summary: 'Update channel (server owner only)' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateChannelDto,
    @Request() req,
  ) {
    return this.channelsService.update(id, dto, req.user.id);
  }

  @Delete('channels/:id')
  @ApiOperation({ summary: 'Delete channel (server owner only)' })
  remove(@Param('id') id: string, @Request() req) {
    return this.channelsService.remove(id, req.user.id);
  }

  @Post('channels/:id/join')
  @ApiOperation({ summary: 'Join a channel (must be server member)' })
  join(@Param('id') id: string, @Request() req) {
    return this.channelsService.join(id, req.user.id);
  }

  @Delete('channels/:id/leave')
  @ApiOperation({ summary: 'Leave a channel' })
  leave(@Param('id') id: string, @Request() req) {
    return this.channelsService.leave(id, req.user.id);
  }

  @Get('channels/:id/members')
  @ApiOperation({ summary: 'Get members of a channel' })
  getMembers(@Param('id') id: string) {
    return this.channelsService.getMembers(id);
  }
}
