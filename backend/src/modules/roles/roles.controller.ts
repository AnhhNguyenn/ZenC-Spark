import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { RolesService } from './roles.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Permission } from '../../common/enums/permission.enum';

@Controller('api/roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Permissions(Permission.ROLE_MANAGE)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  create(
    @Body()
    createRoleDto: {
      name: string;
      permissions: string[];
      description?: string;
    },
  ) {
    return this.rolesService.create(
      createRoleDto.name,
      createRoleDto.permissions,
      createRoleDto.description,
    );
  }

  @Get()
  findAll() {
    return this.rolesService.findAll();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateData: any) {
    return this.rolesService.update(id, updateData);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.rolesService.remove(id);
  }
}
