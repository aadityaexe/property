const fs = require('fs');
const path = require('path');
const dir = path.join(process.cwd(), 'components', 'dashboard', 'user');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

files.forEach(file => {
  const p = path.join(dir, file);
  let content = fs.readFileSync(p, 'utf8');
  
  // Replace to add flex-1 to the main container
  const target = /className="flex bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative/g;
  const replacement = 'className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative';
  
  if (target.test(content)) {
    content = content.replace(target, replacement);
    fs.writeFileSync(p, content);
    console.log('Updated height in', file);
  }
});
