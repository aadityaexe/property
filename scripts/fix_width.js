const fs = require('fs');
const path = require('path');

const dirs = [
  path.join(process.cwd(), 'components', 'admin'),
  path.join(process.cwd(), 'components', 'dashboard', 'user')
];

dirs.forEach(dir => {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

  files.forEach(file => {
    const p = path.join(dir, file);
    let content = fs.readFileSync(p, 'utf8');
    
    const target1 = /className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative"/g;
    const replacement1 = 'className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-w-0 max-w-full"';
    
    const target2 = /className="flex h-full w-full flex-col /g;
    const replacement2 = 'className="flex h-full w-full max-w-full flex-col min-w-0 ';
    
    let changed = false;
    if (target1.test(content)) {
      content = content.replace(target1, replacement1);
      changed = true;
    }
    if (target2.test(content)) {
      content = content.replace(target2, replacement2);
      changed = true;
    }
    
    if (changed) {
      fs.writeFileSync(p, content);
      console.log('Fixed width in', file);
    }
  });
});
