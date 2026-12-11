import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';

interface TaskRow {
  title: string;
  difficulty: 'HARD' | 'MEDIUM' | 'EASY';
  status: string;
  deadline: string;
  action: string;
  tone: 'danger' | 'warning' | 'info' | 'success' | 'neutral';
  transferred?: boolean;
  needsHelp?: boolean;
  description: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, NzButtonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.less'
})
export class AppComponent {
  readonly navigation = [
    { path: '/dashboard', label: 'Team Dashboard' },
    { path: '/my-tasks', label: 'My Tasks' },
    { path: '/support-workspace', label: 'Support Workspace' },
    { path: '/contributions', label: 'My Contributions' },
    { path: '/members', label: 'Members' }
  ];

  readonly tasks: TaskRow[] = [
    { title: 'Hoàn thiện luồng chấp nhận lời mời qua token', difficulty: 'HARD', status: 'Quá hạn', deadline: 'Trễ 2 ngày', action: 'Chi tiết', tone: 'danger', needsHelp: true, description: 'Kiểm tra token một lần dùng, hết hạn và quyền vào đúng Workspace.' },
    { title: 'Tích hợp bộ lọc ưu tiên task trên Team Dashboard', difficulty: 'HARD', status: 'Cần sửa', deadline: '14/12 · 23:59', action: 'Chi tiết', tone: 'warning', transferred: true, description: 'Sắp xếp task quá hạn lên đầu, task DONE xuống cuối và giữ một dòng cho mỗi task.' },
    { title: 'Xây dựng form tạo kế hoạch task', difficulty: 'MEDIUM', status: 'Chờ TL duyệt', deadline: '16/12 · 23:59', action: 'Chi tiết', tone: 'info', description: 'Form gồm tên, mô tả, đầu ra, ngày bắt đầu, deadline và độ khó.' },
    { title: 'Kiểm tra giao diện mobile', difficulty: 'EASY', status: 'Đang làm', deadline: '18/12 · 23:59', action: 'Chi tiết', tone: 'neutral', description: 'Kiểm tra viewport 390×844, sidebar dạng menu và drawer toàn màn hình.' },
    { title: 'Thiết lập cấu trúc cơ sở dữ liệu', difficulty: 'EASY', status: 'DONE', deadline: '10/12 · 23:59', action: 'Chi tiết', tone: 'success', description: 'Migration đã được TL nghiệm thu.' }
  ];

  activePath = this.navigation.some(item => item.path === window.location.pathname) ? window.location.pathname : '/dashboard';
  menuOpen = false;
  selectedTask: TaskRow | null = null;

  get pageTitle(): string {
    return this.navigation.find(item => item.path === this.activePath)?.label ?? 'Team Dashboard';
  }

  get doneCount(): number { return this.tasks.filter(task => task.status === 'DONE').length; }
  get submittedCount(): number { return this.tasks.filter(task => task.status === 'Chờ TL duyệt').length; }

  navigate(event: Event, path: string): void {
    event.preventDefault();
    history.pushState({}, '', path);
    this.activePath = path;
    this.menuOpen = false;
    this.selectedTask = null;
  }

  @HostListener('window:popstate')
  onPopState(): void { this.activePath = window.location.pathname; }

  openTask(task: TaskRow): void { this.selectedTask = task; }
  closeTask(): void { this.selectedTask = null; }
}
