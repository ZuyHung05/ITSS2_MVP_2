import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { AppComponent } from './app/shared/layout/app.component';
import { idempotencyInterceptor } from './app/core/interceptors/idempotency.interceptor';
bootstrapApplication(AppComponent,{providers:[provideAnimations(),provideHttpClient(withInterceptors([idempotencyInterceptor]))]}).catch(console.error);
