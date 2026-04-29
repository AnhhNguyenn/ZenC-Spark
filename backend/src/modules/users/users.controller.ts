import { Controller, Get, Patch, Post, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Permission } from '../../common/enums/permission.enum';

@Controller('api/users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Self-service routes (no admin permission needed) — must be BEFORE :id routes
  @Get('me/dashboard')
  getDashboard(@Request() req) {
    return this.usersService.getDashboard(req.user.userId);
  }

  @Patch('me')
  updateSelf(@Request() req, @Body() updateData: any) {
    return this.usersService.updateSelf(req.user.userId, updateData);
  }

  @Patch('me/password')
  changePassword(@Request() req, @Body() body: any) {
    return this.usersService.changePassword(req.user.userId, body.currentPassword, body.newPassword);
  }

  // Admin routes
  @Get()
  @Permissions(Permission.USER_MANAGE)
  findAll() {
    return this.usersService.findAll();
  }

  @Post()
  @Permissions(Permission.USER_MANAGE)
  create(@Body() createData: any) {
    return this.usersService.create(createData);
  }

  @Patch(':id')
  @Permissions(Permission.USER_MANAGE)
  update(@Param('id') id: string, @Body() updateData: any) {
    return this.usersService.update(id, updateData);
  }

  @Delete(':id')
  @Permissions(Permission.USER_MANAGE)
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
