import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    let user = await this.usersService.create(registerDto);
    const populatedUser = await this.usersService.findById(user._id.toString());
    if (!populatedUser) {
      throw new UnauthorizedException('Error retrieving created user');
    }
    user = populatedUser;

    const roleName = (user.roleId as any)?.name || 'student';
    const permissions = (user.roleId as any)?.permissions || [];

    const payload = {
      sub: user._id,
      email: user.email,
      permissions,
      managedCategories: user.managedCategories || [],
    };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: roleName,
        permissions,
        managedCategories: user.managedCategories || [],
        avatar: user.avatar,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(loginDto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const roleName = (user.roleId as any)?.name || 'student';
    const permissions = (user.roleId as any)?.permissions || [];

    const payload = {
      sub: user._id,
      email: user.email,
      permissions,
      managedCategories: user.managedCategories || [],
    };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: roleName,
        permissions,
        managedCategories: user.managedCategories || [],
        avatar: user.avatar,
      },
    };
  }
}
