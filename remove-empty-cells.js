const fs = require('fs');
const path = require('path');
const dir = path.join(process.cwd(), 'components', 'admin');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

let modifications = 0;
files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Remove empty TableHead left behind. Wait, earlier script already removed the entire TableHead.
  // Actually, some files might have empty `<TableHead className="w-12 pl-4 py-3"></TableHead>` if my first script didn't catch them.
  // Wait, my FIRST script successfully deleted the entire TableHead: `/<TableHead[^>]*>\s*<Checkbox[^>]*toggleSelectAll[^>]*\/>\s*<\/TableHead>/g`
  // But my robust Checkbox script just removed `<Checkbox />`. 
  // Let's remove any empty TableHead.
  content = content.replace(/<TableHead[^>]*>\s*<\/TableHead>/g, '');
  
  // Remove empty TableCell with the exact onClick handler
  content = content.replace(/<TableCell className="pl-4 py-4" onClick={\(e\) => e\.stopPropagation\(\)}>\s*<\/TableCell>/g, '');
  
  // Remove empty TableCell with no handlers (some files might have this or variations)
  content = content.replace(/<TableCell className="pl-4 py-4">\s*<\/TableCell>/g, '');

  // Or maybe a TableCell with just one empty space inside. Let's make it more robust.
  // Just remove any empty TableCell that was clearly meant for the checkbox (it has `pl-4` or similar).
  content = content.replace(/<TableCell[^>]*onClick={\(e\) => e\.stopPropagation\(\)}[^>]*>\s*<\/TableCell>/g, '');
  content = content.replace(/<TableCell[^>]*w-12[^>]*>\s*<\/TableCell>/g, ''); // just in case

  // Remove empty mobile div
  content = content.replace(/<div onClick={\(e\) => e\.stopPropagation\(\)}>\s*<\/div>/g, '');

  // Remove other empty divs left behind by the checkbox removal, specifically those that look like they had the Checkbox
  content = content.replace(/<div[^>]*onClick={\(e\) => e\.stopPropagation\(\)}[^>]*>\s*<\/div>/g, '');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content);
    console.log('Modified', file);
    modifications++;
  }
});
console.log('Total files modified:', modifications);
