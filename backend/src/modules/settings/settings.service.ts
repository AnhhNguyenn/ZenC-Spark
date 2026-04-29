import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Setting } from './schemas/setting.schema';

@Injectable()
export class SettingsService implements OnModuleInit {
  constructor(
    @InjectModel(Setting.name) private settingModel: Model<Setting>,
  ) {}

  async onModuleInit() {
    await this.seedDefaults();
  }

  private async seedDefaults() {
    const defaults = [
      { key: 'allowRegistration', value: true, description: 'Cho phép đăng ký tài khoản mới' },
      { key: 'maintenanceMode', value: false, description: 'Bật chế độ bảo trì hệ thống' },
      { key: 'maxLoginAttempts', value: 5, description: 'Số lần đăng nhập sai tối đa' },
    ];

    for (const item of defaults) {
      const exists = await this.settingModel.findOne({ key: item.key }).exec();
      if (!exists) {
        await new this.settingModel(item).save();
      }
    }
  }

  async findAll(): Promise<Setting[]> {
    return this.settingModel.find().lean().exec();
  }

  async findOne(key: string): Promise<Setting | null> {
    return this.settingModel.findOne({ key }).lean().exec();
  }

  async update(key: string, value: any): Promise<Setting | null> {
    return this.settingModel.findOneAndUpdate(
      { key },
      { value },
      { new: true, upsert: true },
    ).exec();
  }
}
