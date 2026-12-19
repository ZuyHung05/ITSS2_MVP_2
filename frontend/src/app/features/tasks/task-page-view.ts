export abstract class TaskPageView {
  vm:any;
  get week6():any { return this.vm.week6; }
  get imagePreview():any { return this.vm.imagePreview; }
  get imageFileName():string { return this.vm.imageFile?.name || ''; }
  get sampleImage():any { return this.vm.sampleImage; }
  chooseImage(...args:any[]):any { return this.vm.chooseImage(...args); }
  useSample(...args:any[]):any { return this.vm.useSample(...args); }
  get workspaceId():any { return this.vm.workspaceId; }
  set workspaceId(value:any) { this.vm.workspaceId=value; }
  get lead():any { return this.vm.lead; }
  set lead(value:any) { this.vm.lead=value; }
  get tasks():any { return this.vm.tasks; }
  set tasks(value:any) { this.vm.tasks=value; }
  get modules():any { return this.vm.modules; }
  set modules(value:any) { this.vm.modules=value; }
  get selected():any { return this.vm.selected; }
  set selected(value:any) { this.vm.selected=value; }
  get submissions():any { return this.vm.submissions; }
  set submissions(value:any) { this.vm.submissions=value; }
  get planHistory():any { return this.vm.planHistory; }
  set planHistory(value:any) { this.vm.planHistory=value; }
  get deadlineHistory():any { return this.vm.deadlineHistory; }
  set deadlineHistory(value:any) { this.vm.deadlineHistory=value; }
  get drawerOpen():any { return this.vm.drawerOpen; }
  set drawerOpen(value:any) { this.vm.drawerOpen=value; }
  get createOpen():any { return this.vm.createOpen; }
  set createOpen(value:any) { this.vm.createOpen=value; }
  get busy():any { return this.vm.busy; }
  set busy(value:any) { this.vm.busy=value; }
  get error():any { return this.vm.error; }
  set error(value:any) { this.vm.error=value; }
  get formError():any { return this.vm.formError; }
  set formError(value:any) { this.vm.formError=value; }
  get reportOpen():any { return this.vm.reportOpen; }
  set reportOpen(value:any) { this.vm.reportOpen=value; }
  get reportBusy():any { return this.vm.reportBusy; }
  set reportBusy(value:any) { this.vm.reportBusy=value; }
  get reportLoading():any { return this.vm.reportLoading; }
  set reportLoading(value:any) { this.vm.reportLoading=value; }
  get reportError():any { return this.vm.reportError; }
  set reportError(value:any) { this.vm.reportError=value; }
  get checkpoint():any { return this.vm.checkpoint; }
  set checkpoint(value:any) { this.vm.checkpoint=value; }
  get report():any { return this.vm.report; }
  set report(value:any) { this.vm.report=value; }
  get search():any { return this.vm.search; }
  set search(value:any) { this.vm.search=value; }
  get status():any { return this.vm.status; }
  set status(value:any) { this.vm.status=value; }
  get difficulty():any { return this.vm.difficulty; }
  set difficulty(value:any) { this.vm.difficulty=value; }
  get taskPage():any { return this.vm.taskPage; }
  set taskPage(value:any) { this.vm.taskPage=value; }
  get resultText():any { return this.vm.resultText; }
  set resultText(value:any) { this.vm.resultText=value; }
  get evidenceUrl():any { return this.vm.evidenceUrl; }
  set evidenceUrl(value:any) { this.vm.evidenceUrl=value; }
  get helpOpen():any { return this.vm.helpOpen; }
  set helpOpen(value:any) { this.vm.helpOpen=value; }
  get helpReason():any { return this.vm.helpReason; }
  set helpReason(value:any) { this.vm.helpReason=value; }
  get requestedSupport():any { return this.vm.requestedSupport; }
  set requestedSupport(value:any) { this.vm.requestedSupport=value; }
  get helpError():any { return this.vm.helpError; }
  set helpError(value:any) { this.vm.helpError=value; }
  get helps():any { return this.vm.helps; }
  set helps(value:any) { this.vm.helps=value; }
  get deadlineOpen():any { return this.vm.deadlineOpen; }
  set deadlineOpen(value:any) { this.vm.deadlineOpen=value; }
  get proposedDeadline():any { return this.vm.proposedDeadline; }
  set proposedDeadline(value:any) { this.vm.proposedDeadline=value; }
  get deadlineError():any { return this.vm.deadlineError; }
  set deadlineError(value:any) { this.vm.deadlineError=value; }
  get proposalOpen():any { return this.vm.proposalOpen; }
  set proposalOpen(value:any) { this.vm.proposalOpen=value; }
  get proposalError():any { return this.vm.proposalError; }
  set proposalError(value:any) { this.vm.proposalError=value; }
  get proposal():any { return this.vm.proposal; }
  set proposal(value:any) { this.vm.proposal=value; }
  get draft():any { return this.vm.draft; }
  set draft(value:any) { this.vm.draft=value; }
  get editingTask():any { return this.vm.editingTask; }
  set editingTask(value:any) { this.vm.editingTask=value; }
  get draftModuleOptions():any { return this.vm.draftModuleOptions; }
  set draftModuleOptions(value:any) { this.vm.draftModuleOptions=value; }
  get visibleTasks():any { return this.vm.visibleTasks; }
  set visibleTasks(value:any) { this.vm.visibleTasks=value; }
  get pagedTasks():any { return this.vm.pagedTasks; }
  set pagedTasks(value:any) { this.vm.pagedTasks=value; }
  get taskPageCount():any { return this.vm.taskPageCount; }
  set taskPageCount(value:any) { this.vm.taskPageCount=value; }
  get currentSubmission():any { return this.vm.currentSubmission; }
  set currentSubmission(value:any) { this.vm.currentSubmission=value; }
  get checkpointLabel():any { return this.vm.checkpointLabel; }
  set checkpointLabel(value:any) { this.vm.checkpointLabel=value; }
  get reportLocked():any { return this.vm.reportLocked; }
  set reportLocked(value:any) { this.vm.reportLocked=value; }
  get editable():any { return this.vm.editable; }
  set editable(value:any) { this.vm.editable=value; }
  get fixRequired():any { return this.vm.fixRequired; }
  set fixRequired(value:any) { this.vm.fixRequired=value; }
  get submitted():any { return this.vm.submitted; }
  set submitted(value:any) { this.vm.submitted=value; }
  get done():any { return this.vm.done; }
  set done(value:any) { this.vm.done=value; }
  get drawerWidth():any { return this.vm.drawerWidth; }
  set drawerWidth(value:any) { this.vm.drawerWidth=value; }
  get handoff():any { return this.vm.handoff; }
  set handoff(value:any) { this.vm.handoff=value; }
  get statusLabel():any { return this.vm.statusLabel; }
  set statusLabel(value:any) { this.vm.statusLabel=value; }
  load(...args:any[]):any { return this.vm.load(...args); }
  overdue(...args:any[]):any { return this.vm.overdue(...args); }
  handoffTask(...args:any[]):any { return this.vm.handoffTask(...args); }
  rowLabel(...args:any[]):any { return this.vm.rowLabel(...args); }
  badge(...args:any[]):any { return this.vm.badge(...args); }
  difficultyClass(...args:any[]):any { return this.vm.difficultyClass(...args); }
  open(...args:any[]):any { return this.vm.open(...args); }
  close(...args:any[]):any { return this.vm.close(...args); }
  proposeDeadline(...args:any[]):any { return this.vm.proposeDeadline(...args); }
  openProposal(...args:any[]):any { return this.vm.openProposal(...args); }
  sendProposal(...args:any[]):any { return this.vm.sendProposal(...args); }
  askHelp(...args:any[]):any { return this.vm.askHelp(...args); }
  submit(...args:any[]):any { return this.vm.submit(...args); }
  startWork(...args:any[]):any { return this.vm.startWork(...args); }
  create(...args:any[]):any { return this.vm.create(...args); }
  newTask(...args:any[]):any { return this.vm.newTask(...args); }
  editDraft(...args:any[]):any { return this.vm.editDraft(...args); }
  openReport(...args:any[]):any { return this.vm.openReport(...args); }
  saveReport(...args:any[]):any { return this.vm.saveReport(...args); }
}
