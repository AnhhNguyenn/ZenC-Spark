import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UsersService } from '../users/users.service';

@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Request() req) {
    const user = await this.usersService.findById(req.user.userId);
    if (!user) return req.user;
    const roleName = (user.roleId as any)?.name || 'student';
    const permissions = (user.roleId as any)?.permissions || [];
    return {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: roleName,
      permissions,
      managedCategories: user.managedCategories || [],
      avatar: user.avatar,
      phone: user.phone,
      dob: user.dob,
      address: user.address,
    };
  }
}
