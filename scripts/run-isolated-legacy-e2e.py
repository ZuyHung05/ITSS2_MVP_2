#!/usr/bin/env python3
"""Run state-changing legacy E2E cases against a fresh local database per case.

Create and migrate the local template first. The script refuses to overwrite a
pre-existing case database; it removes only databases it created itself.
"""
import os
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
frontend = root / 'frontend'
output = root / '.scratch' / 'isolated-legacy-e2e'
output.mkdir(parents=True, exist_ok=True)
port = os.environ.get('E2E_PG_PORT', '55439')
user = os.environ.get('DB_USERNAME', 'hanare')
password = os.environ.get('DB_PASSWORD')
if not password:
    sys.exit('DB_PASSWORD is required for the local test database')
env = os.environ.copy()
env.update(PGPASSWORD=password, PHASE2_MUTATION_E2E='1', PHASE3_MUTATION_E2E='1',
           DB_URL=f'jdbc:postgresql://127.0.0.1:{port}/hanare_week6_case_test',
           SLACK_ENABLED='false', SLACK_BOT_TOKEN='')
for name in list(env):
    if name.startswith('SLACK_WEBHOOK_'):
        del env[name]
env.pop('DEMO_SESSION_CODE', None)
env.pop('DEMO_SESSION_TOKEN', None)
env.pop('PLAYWRIGHT_BASE_URL', None)
env.pop('PLAYWRIGHT_API_BASE_URL', None)
cases = [('phase2-network-retry.spec.ts',5),('phase2-races.spec.ts',9),
         ('phase2-review-actions.spec.ts',12),('phase2-review-actions.spec.ts',32),
         ('phase2-review-actions.spec.ts',57),('phase2-review-actions.spec.ts',68),
         ('phase2-review-actions.spec.ts',81),('phase3-full-flow.spec.ts',34),
         ('phase3-full-flow.spec.ts',115)]
selected = os.environ.get('E2E_CASE_FILTER', '')
projects = os.environ.get('E2E_PROJECTS', 'desktop,mobile').split(',')
results=[]
for project in projects:
    for filename,line in cases:
        label=f'{project}-{filename[:-8]}-{line}'
        if selected and selected not in label:
            continue
        created=False
        try:
            subprocess.run(['createdb','-h','127.0.0.1','-p',port,'-U',user,'-T',
                            'hanare_week6_template_test','hanare_week6_case_test'],
                           env=env,check=True,stdout=subprocess.DEVNULL)
            created=True
            with (output / (label+'.log')).open('w') as log:
                result=subprocess.run(['npx','playwright','test',f'e2e/{filename}:{line}',
                                       '--project='+project,'--workers=1','--output='+str(output / (label+'-artifacts'))],
                                      cwd=frontend,env=env,stdout=log,stderr=subprocess.STDOUT)
            results.append((label,result.returncode))
            print(f'{label}: {"ĐẠT" if result.returncode == 0 else "LỖI"}',flush=True)
        finally:
            if created:
                subprocess.run(['dropdb','-h','127.0.0.1','-p',port,'-U',user,
                                '--if-exists','hanare_week6_case_test'],env=env,check=True)
print(f'{sum(code == 0 for _,code in results)}/{len(results)} đạt',flush=True)
sys.exit(0 if all(code == 0 for _,code in results) else 1)
