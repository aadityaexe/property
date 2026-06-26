const fs = require('fs');
const path = require('path');
const dir = path.join(process.cwd(), 'components', 'admin');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // 1. Remove TableHead containing Checkbox with toggleSelectAll
  content = content.replace(/<TableHead[^>]*>[\s\S]*?<Checkbox[\s\S]*?toggleSelectAll[\s\S]*?<\/TableHead>/g, '');
  
  // 2. Remove TableCell containing Checkbox with toggleSelect
  content = content.replace(/<TableCell[^>]*>[\s\S]*?<Checkbox[\s\S]*?toggleSelect\([\s\S]*?<\/TableCell>/g, '');
  
  // 3. Remove div containing Checkbox with toggleSelect (for mobile view)
  // This matches a div that wraps a Checkbox
  content = content.replace(/<div[^>]*>[\s\S]*?<Checkbox[\s\S]*?toggleSelect\([\s\S]*?<\/div>/g, '');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content);
    console.log('Modified', file);
  }
});
