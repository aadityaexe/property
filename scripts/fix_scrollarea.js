const fs = require('fs');
const path = require('path');
const dir = path.join(process.cwd(), 'components', 'dashboard', 'user');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

files.forEach(file => {
  const p = path.join(dir, file);
  let content = fs.readFileSync(p, 'utf8');
  
  if (content.includes('<ScrollArea className="flex-1')) {
    content = content.replace(/<ScrollArea className="flex-1/g, '<ScrollArea className="flex-1 min-h-0');
    fs.writeFileSync(p, content);
    console.log('Fixed ScrollArea in', file);
  }
});
