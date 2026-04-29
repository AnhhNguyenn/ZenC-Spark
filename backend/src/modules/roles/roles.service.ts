import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Role } from './schemas/role.schema';

@Injectable()
export class RolesService {
  constructor(@InjectModel(Role.name) private roleModel: Model<Role>) {}

  async create(
    name: string,
    permissions: string[],
    description?: string,
  ): Promise<Role> {
    const existing = await this.roleModel.findOne({ name }).exec();
    if (existing) {
      throw new ConflictException(`Role ${name} already exists`);
    }
    const role = new this.roleModel({ name, permissions, description });
    return role.save();
  }

  async findAll(): Promise<Role[]> {
    return this.roleModel.find().lean().exec();
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleModel.findById(id).lean().exec();
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async update(id: string, updateData: any): Promise<Role> {
    const role = await this.roleModel.findByIdAndUpdate(id, updateData, { new: true }).exec();
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.roleModel.findByIdAndDelete(id).exec();
    return { deleted: true };
  }
}
