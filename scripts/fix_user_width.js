const fs = require('fs');
const path = require('path');

const dir = path.join(process.cwd(), 'components', 'dashboard', 'user');

if (fs.existsSync(dir)) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

  files.forEach(file => {
    const p = path.join(dir, file);
    let content = fs.readFileSync(p, 'utf8');
    
    // Replace the main wrapper to include min-w-0 max-w-full
    const target1 = /className="relative flex h-\[calc\(100vh-140px\)\] w-full overflow-hidden bg-\[\#f8fcf9\] animate-fade-in rounded-2xl border border-gray-100 shadow-sm"/g;
    const replacement1 = 'className="relative flex h-[calc(100vh-140px)] w-full max-w-full min-w-0 overflow-hidden bg-[#f8fcf9] animate-fade-in rounded-2xl border border-gray-100 shadow-sm"';
    
    let changed = false;
    if (target1.test(content)) {
      content = content.replace(target1, replacement1);
      changed = true;
    }
    
    if (changed) {
      fs.writeFileSync(p, content);
      console.log('Fixed width in user tab:', file);
    }
  });
}
