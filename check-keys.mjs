// Scan the Git index, including staged content. Never print the matching values.
import { spawnSync } from 'node:child_process';
const patterns = [
  'AIza[A-Za-z0-9_-]{35}',
  '-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----',
  'gh[pousr]_[a-zA-Z0-9]{36,}',
  'github_pat_[a-zA-Z0-9_]{60,}',
  'GOCSPX-[A-Za-z0-9_-]{24,}',
  'AKIA[A-Z0-9]{16}',
];
const result = spawnSync('git', ['grep','--cached','-a','-l','-E','-e',patterns.join('|'),'--'],{ encoding:'utf8' });
if(result.status !== 1) {
  if(result.status===0) console.error('Blocked credential pattern in tracked files\n'+result.stdout);
  else console.error('Unable to scan Git index');
  process.exit(1);
}
console.log('No recognized credential patterns in the Git index');
