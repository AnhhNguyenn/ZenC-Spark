import { AppService } from './app.service';
import { UsersService } from './modules/users/users.service';

@Controller('api/system')
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly usersService: UsersService,
  ) {}

  @Get('stats')
  getStats() {
    return this.usersService.getSystemStats();
  }
}
