import fs from 'fs';
import path from 'path';

const filesToUpdate = [
  'app/(public)/page.tsx',
  'app/(public)/properties/page.tsx',
  'app/(public)/rent/page.tsx',
  'components/dashboard/user/saved-properties-tab.tsx',
  'components/dashboard/user/sent-inquiries-tab.tsx',
  'components/dashboard/user/incoming-inquiries-tab.tsx',
  'app/dashboard/surveyor/page.tsx',
  'app/dashboard/agent/inquiries/[id]/page.tsx'
];

for (const relPath of filesToUpdate) {
  const filePath = path.join(process.cwd(), relPath);
  if (!fs.existsSync(filePath)) {
    console.log(`Skipping ${relPath} (not found)`);
    continue;
  }
  
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Add import if not present
  if (!content.includes('generatePropertySlug')) {
    if (content.includes('from "@/lib/utils"')) {
      content = content.replace(/from "@\/lib\/utils"/g, 'from "@/lib/utils"');
      content = content.replace(/import \{([^}]+)\} from "@\/lib\/utils"/, (match, p1) => {
        return `import { ${p1.trim()}, generatePropertySlug } from "@/lib/utils"`;
      });
    } else {
      // just add it at the top
      content = `import { generatePropertySlug } from "@/lib/utils";\n` + content;
    }
  }

  // Replace links
  // We look for `/properties/${something.id}` and replace with `/properties/${generatePropertySlug(something)}`
  // E.g. href={`/properties/${p.id}`} -> href={`/properties/${generatePropertySlug(p)}`}
  content = content.replace(/\/properties\/\$\{([a-zA-Z0-9_]+)\.id\}/g, '/properties/${generatePropertySlug($1)}');
  
  // What about `selectedItem.property.id`?
  content = content.replace(/\/properties\/\$\{([a-zA-Z0-9_]+\.property)\.id\}/g, '/properties/${generatePropertySlug($1)}');
  
  // What about just propertyId?
  content = content.replace(/\/properties\/\$\{([a-zA-Z0-9_]+)\}/g, (match, p1) => {
    if (p1.includes('.id')) return match; // already handled
    return `/properties/\${generatePropertySlug({ id: ${p1} })}`;
  });

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${relPath}`);
  }
}
