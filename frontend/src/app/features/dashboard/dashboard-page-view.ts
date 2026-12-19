export abstract class DashboardPageView {
  vm:any;
  get reviewImage():any { return this.vm.reviewImage; }
  get week6():any { return this.vm.week6; }
  get workspaceId():any { return this.vm.workspaceId; }
  set workspaceId(value:any) { this.vm.workspaceId=value; }
  get lead():any { return this.vm.lead; }
  set lead(value:any) { this.vm.lead=value; }
  get data():any { return this.vm.data; }
  set data(value:any) { this.vm.data=value; }
  get error():any { return this.vm.error; }
  set error(value:any) { this.vm.error=value; }
  get busy():any { return this.vm.busy; }
  set busy(value:any) { this.vm.busy=value; }
  get memberId():any { return this.vm.memberId; }
  set memberId(value:any) { this.vm.memberId=value; }
  get priorityPage():any { return this.vm.priorityPage; }
  set priorityPage(value:any) { this.vm.priorityPage=value; }
  get planOpen():any { return this.vm.planOpen; }
  set planOpen(value:any) { this.vm.planOpen=value; }
  get plans():any { return this.vm.plans; }
  set plans(value:any) { this.vm.plans=value; }
  get planComment():any { return this.vm.planComment; }
  set planComment(value:any) { this.vm.planComment=value; }
  get reviewOpen():any { return this.vm.reviewOpen; }
  set reviewOpen(value:any) { this.vm.reviewOpen=value; }
  get reviewing():any { return this.vm.reviewing; }
  set reviewing(value:any) { this.vm.reviewing=value; }
  get reviewDecision():any { return this.vm.reviewDecision; }
  set reviewDecision(value:any) { this.vm.reviewDecision=value; }
  get reviewComment():any { return this.vm.reviewComment; }
  set reviewComment(value:any) { this.vm.reviewComment=value; }
  get nextDeadline():any { return this.vm.nextDeadline; }
  set nextDeadline(value:any) { this.vm.nextDeadline=value; }
  get supportOpen():any { return this.vm.supportOpen; }
  set supportOpen(value:any) { this.vm.supportOpen=value; }
  get supportTask():any { return this.vm.supportTask; }
  set supportTask(value:any) { this.vm.supportTask=value; }
  get supportDetail():any { return this.vm.supportDetail; }
  set supportDetail(value:any) { this.vm.supportDetail=value; }
  get publicDescription():any { return this.vm.publicDescription; }
  set publicDescription(value:any) { this.vm.publicDescription=value; }
  get scheduleOpen():any { return this.vm.scheduleOpen; }
  set scheduleOpen(value:any) { this.vm.scheduleOpen=value; }
  get scheduleWeekday():any { return this.vm.scheduleWeekday; }
  set scheduleWeekday(value:any) { this.vm.scheduleWeekday=value; }
  get scheduleTime():any { return this.vm.scheduleTime; }
  set scheduleTime(value:any) { this.vm.scheduleTime=value; }
  get scheduleZone():any { return this.vm.scheduleZone; }
  set scheduleZone(value:any) { this.vm.scheduleZone=value; }
  get followOpen():any { return this.vm.followOpen; }
  set followOpen(value:any) { this.vm.followOpen=value; }
  get followTask():any { return this.vm.followTask; }
  set followTask(value:any) { this.vm.followTask=value; }
  get followDeadline():any { return this.vm.followDeadline; }
  set followDeadline(value:any) { this.vm.followDeadline=value; }
  get followComment():any { return this.vm.followComment; }
  set followComment(value:any) { this.vm.followComment=value; }
  get helpOpen():any { return this.vm.helpOpen; }
  set helpOpen(value:any) { this.vm.helpOpen=value; }
  get helpRequests():any { return this.vm.helpRequests; }
  set helpRequests(value:any) { this.vm.helpRequests=value; }
  get reportsOpen():any { return this.vm.reportsOpen; }
  set reportsOpen(value:any) { this.vm.reportsOpen=value; }
  get reports():any { return this.vm.reports; }
  set reports(value:any) { this.vm.reports=value; }
  get selectedReport():any { return this.vm.selectedReport; }
  set selectedReport(value:any) { this.vm.selectedReport=value; }
  get detailOpen():any { return this.vm.detailOpen; }
  set detailOpen(value:any) { this.vm.detailOpen=value; }
  get detailTask():any { return this.vm.detailTask; }
  set detailTask(value:any) { this.vm.detailTask=value; }
  get detailRow():any { return this.vm.detailRow; }
  get detailSubmissions():any { return this.vm.detailSubmissions; }
  set detailSubmissions(value:any) { this.vm.detailSubmissions=value; }
  get moduleOpen():any { return this.vm.moduleOpen; }
  set moduleOpen(value:any) { this.vm.moduleOpen=value; }
  get moduleList():any { return this.vm.moduleList; }
  set moduleList(value:any) { this.vm.moduleList=value; }
  get memberOptions():any { return this.vm.memberOptions; }
  set memberOptions(value:any) { this.vm.memberOptions=value; }
  get moduleForm():any { return this.vm.moduleForm; }
  set moduleForm(value:any) { this.vm.moduleForm=value; }
  get moduleError():any { return this.vm.moduleError; }
  set moduleError(value:any) { this.vm.moduleError=value; }
  get tasks():any { return this.vm.tasks; }
  set tasks(value:any) { this.vm.tasks=value; }
  get pagedTasks():any { return this.vm.pagedTasks; }
  set pagedTasks(value:any) { this.vm.pagedTasks=value; }
  get pageCount():any { return this.vm.pageCount; }
  set pageCount(value:any) { this.vm.pageCount=value; }
  get cards():any { return this.vm.cards; }
  set cards(value:any) { this.vm.cards=value; }
  get checkpointLabel():any { return this.vm.checkpointLabel; }
  set checkpointLabel(value:any) { this.vm.checkpointLabel=value; }
  load(...args:any[]):any { return this.vm.load(...args); }
  label(...args:any[]):any { return this.vm.label(...args); }
  statusLabel(...args:any[]):any { return this.vm.statusLabel(...args); }
  statusClass(...args:any[]):any { return this.vm.statusClass(...args); }
  difficultyClass(...args:any[]):any { return this.vm.difficultyClass(...args); }
  handoffTask(...args:any[]):any { return this.vm.handoffTask(...args); }
  choose(...args:any[]):any { return this.vm.choose(...args); }
  openPlans(...args:any[]):any { return this.vm.openPlans(...args); }
  decidePlan(...args:any[]):any { return this.vm.decidePlan(...args); }
  openReview(...args:any[]):any { return this.vm.openReview(...args); }
  submitReview(...args:any[]):any { return this.vm.submitReview(...args); }
  openSupport(...args:any[]):any { return this.vm.openSupport(...args); }
  publishSupport(...args:any[]):any { return this.vm.publishSupport(...args); }
  saveSchedule(...args:any[]):any { return this.vm.saveSchedule(...args); }
  openFollow(...args:any[]):any { return this.vm.openFollow(...args); }
  saveFollow(...args:any[]):any { return this.vm.saveFollow(...args); }
  openHelp(...args:any[]):any { return this.vm.openHelp(...args); }
  resolveHelp(...args:any[]):any { return this.vm.resolveHelp(...args); }
  openReports(...args:any[]):any { return this.vm.openReports(...args); }
  showReport(...args:any[]):any { return this.vm.showReport(...args); }
  openDetail(...args:any[]):any { return this.vm.openDetail(...args); }
  closeDetail():any { return this.vm.closeDetail(); }
  openModules(...args:any[]):any { return this.vm.openModules(...args); }
  resetModuleForm(...args:any[]):any { return this.vm.resetModuleForm(...args); }
  selectModule(...args:any[]):any { return this.vm.selectModule(...args); }
  saveModule(...args:any[]):any { return this.vm.saveModule(...args); }
}
