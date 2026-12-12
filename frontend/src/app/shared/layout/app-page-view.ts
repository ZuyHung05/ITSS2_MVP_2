export abstract class AppPageView {
  vm:any;
  get path():any { return this.vm.path; }
  set path(value:any) { this.vm.path=value; }
  get loading():any { return this.vm.loading; }
  set loading(value:any) { this.vm.loading=value; }
  get menuOpen():any { return this.vm.menuOpen; }
  set menuOpen(value:any) { this.vm.menuOpen=value; }
  get modal():any { return this.vm.modal; }
  set modal(value:any) { this.vm.modal=value; }
  get busy():any { return this.vm.busy; }
  set busy(value:any) { this.vm.busy=value; }
  get error():any { return this.vm.error; }
  set error(value:any) { this.vm.error=value; }
  get success():any { return this.vm.success; }
  set success(value:any) { this.vm.success=value; }
  get email():any { return this.vm.email; }
  set email(value:any) { this.vm.email=value; }
  get password():any { return this.vm.password; }
  set password(value:any) { this.vm.password=value; }
  get displayName():any { return this.vm.displayName; }
  set displayName(value:any) { this.vm.displayName=value; }
  get workspaceName():any { return this.vm.workspaceName; }
  set workspaceName(value:any) { this.vm.workspaceName=value; }
  get inviteEmail():any { return this.vm.inviteEmail; }
  set inviteEmail(value:any) { this.vm.inviteEmail=value; }
  get inviteLink():any { return this.vm.inviteLink; }
  set inviteLink(value:any) { this.vm.inviteLink=value; }
  get inviteGone():any { return this.vm.inviteGone; }
  set inviteGone(value:any) { this.vm.inviteGone=value; }
  get token():any { return this.vm.token; }
  set token(value:any) { this.vm.token=value; }
  get user():any { return this.vm.user; }
  set user(value:any) { this.vm.user=value; }
  get workspaces():any { return this.vm.workspaces; }
  set workspaces(value:any) { this.vm.workspaces=value; }
  get members():any { return this.vm.members; }
  set members(value:any) { this.vm.members=value; }
  get invitations():any { return this.vm.invitations; }
  set invitations(value:any) { this.vm.invitations=value; }
  get preview():any { return this.vm.preview; }
  set preview(value:any) { this.vm.preview=value; }
  get workspaceId():any { return this.vm.workspaceId; }
  set workspaceId(value:any) { this.vm.workspaceId=value; }
  get role():any { return this.vm.role; }
  set role(value:any) { this.vm.role=value; }
  get notifications():any { return this.vm.notifications; }
  set notifications(value:any) { this.vm.notifications=value; }
  get notificationOpen():any { return this.vm.notificationOpen; }
  set notificationOpen(value:any) { this.vm.notificationOpen=value; }
  get navigation():any { return this.vm.navigation; }
  set navigation(value:any) { this.vm.navigation=value; }
  get auth():any { return this.vm.auth; }
  set auth(value:any) { this.vm.auth=value; }
  get lead():any { return this.vm.lead; }
  set lead(value:any) { this.vm.lead=value; }
  get inWorkspace():any { return this.vm.inWorkspace; }
  set inWorkspace(value:any) { this.vm.inWorkspace=value; }
  get currentWorkspaceName():any { return this.vm.currentWorkspaceName; }
  set currentWorkspaceName(value:any) { this.vm.currentWorkspaceName=value; }
  get roleLabel():any { return this.vm.roleLabel; }
  set roleLabel(value:any) { this.vm.roleLabel=value; }
  get inviteEmailMismatch():any { return this.vm.inviteEmailMismatch; }
  set inviteEmailMismatch(value:any) { this.vm.inviteEmailMismatch=value; }
  get unreadCount():any { return this.vm.unreadCount; }
  set unreadCount(value:any) { this.vm.unreadCount=value; }
  statusLabel(...args:any[]):any { return this.vm.statusLabel(...args); }
  statusClass(...args:any[]):any { return this.vm.statusClass(...args); }
  go(...args:any[]):any { return this.vm.go(...args); }
  authSubmit(...args:any[]):any { return this.vm.authSubmit(...args); }
  createWorkspace(...args:any[]):any { return this.vm.createWorkspace(...args); }
  loadMembers(...args:any[]):any { return this.vm.loadMembers(...args); }
  invite(...args:any[]):any { return this.vm.invite(...args); }
  changeInvite(...args:any[]):any { return this.vm.changeInvite(...args); }
  respond(...args:any[]):any { return this.vm.respond(...args); }
  loginForInvite(...args:any[]):any { return this.vm.loginForInvite(...args); }
  logout(...args:any[]):any { return this.vm.logout(...args); }
  load(...args:any[]):any { return this.vm.load(...args); }
  openNotification(...args:any[]):any { return this.vm.openNotification(...args); }
  readNotification(...args:any[]):any { return this.vm.readNotification(...args); }
  selectWorkspace(...args:any[]):any { return this.vm.selectWorkspace(...args); }
}
