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
  ApiResponse,
} from '@nestjs/swagger';
import { ServersService } from './servers.service';
import { CreateServerDto, UpdateServerDto } from './dto/server.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Servers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('servers')
export class ServersController {
  constructor(private serversService: ServersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new server' })
  create(@Body() dto: CreateServerDto, @Request() req) {
    return this.serversService.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all servers' })
  findAll() {
    return this.serversService.findAll();
  }

  @Get('me')
  @ApiOperation({ summary: 'Get servers the current user belongs to' })
  myServers(@Request() req) {
    return this.serversService.findMyServers(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get server by ID' })
  @ApiResponse({ status: 404, description: 'Server not found' })
  findOne(@Param('id') id: string) {
    return this.serversService.findOne(id);
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Get members of a server' })
  getMembers(@Param('id') id: string) {
    return this.serversService.getMembers(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update server (owner only)' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateServerDto,
    @Request() req,
  ) {
    return this.serversService.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete server (owner only)' })
  remove(@Param('id') id: string, @Request() req) {
    return this.serversService.remove(id, req.user.id);
  }

  @Post(':id/join')
  @ApiOperation({ summary: 'Join a server' })
  join(@Param('id') id: string, @Request() req) {
    return this.serversService.join(id, req.user.id);
  }

  @Delete(':id/leave')
  @ApiOperation({ summary: 'Leave a server' })
  leave(@Param('id') id: string, @Request() req) {
    return this.serversService.leave(id, req.user.id);
  }
}
