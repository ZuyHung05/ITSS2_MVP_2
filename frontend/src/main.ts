import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { AppComponent } from './app/shared/layout/app.component';
import { idempotencyInterceptor } from './app/core/interceptors/idempotency.interceptor';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import {
  AppstoreOutline, CheckSquareOutline, SolutionOutline, TrophyOutline, TeamOutline,
  BellOutline, CheckOutline, LeftOutline, DownOutline, MenuOutline, LogoutOutline,
  EyeOutline, ClockCircleOutline, ExportOutline, CalendarOutline
} from '@ant-design/icons-angular/icons';

bootstrapApplication(AppComponent, {
  providers: [
    provideAnimations(),
    provideHttpClient(withInterceptors([idempotencyInterceptor])),
    provideNzIcons([
      AppstoreOutline, CheckSquareOutline, SolutionOutline, TrophyOutline, TeamOutline,
      BellOutline, CheckOutline, LeftOutline, DownOutline, MenuOutline, LogoutOutline,
      EyeOutline, ClockCircleOutline, ExportOutline, CalendarOutline
    ])
  ]
}).catch(console.error);
