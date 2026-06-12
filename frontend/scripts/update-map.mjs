import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const IGNORE_DIRS = new Set(['.git', '.next', 'node_modules', 'dist', '.gemini']);
const IGNORE_FILES = new Set(['pnpm-lock.yaml', 'package-lock.json', '.gitignore']);

function generateTree(dir, prefix = '') {
  let result = '';
  let items = [];

  try {
    items = fs.readdirSync(dir);
  } catch {
    return result;
  }

  const sortedItems = items
    .filter((name) => !IGNORE_DIRS.has(name) && !IGNORE_FILES.has(name))
    .map((name) => {
      const fullPath = path.join(dir, name);
      return { name, isDir: fs.statSync(fullPath).isDirectory() };
    })
    .sort((a, b) => {
      if (a.isDir && !b.isDir) return -1;
      if (!a.isDir && b.isDir) return 1;
      return a.name.localeCompare(b.name);
    });

  sortedItems.forEach((item, index) => {
    const isLast = index === sortedItems.length - 1;
    const marker = isLast ? '└── ' : '├── ';
    result += `${prefix}${marker}${item.name}${item.isDir ? '/' : ''}\n`;

    if (item.isDir) {
      const nextPrefix = prefix + (isLast ? '    ' : '│   ');
      result += generateTree(path.join(dir, item.name), nextPrefix);
    }
  });

  return result;
}

function updateReadme() {
  const readmePath = path.join(ROOT, 'README.md');

  if (!fs.existsSync(readmePath)) {
    console.error('Không tìm thấy README.md');
    process.exit(1);
  }

  console.log('Đang quét cấu trúc thư mục...');
  const folderTree = generateTree(ROOT).trim();

  let content = fs.readFileSync(readmePath, 'utf-8');
  const regex =
    /(## 📂 Cấu trúc thư mục dự án \(Folder Structure\)[\s\S]*?```text\r?\n)([\s\S]*?)(\r?\n```)/;

  if (!regex.test(content)) {
    console.error('Không tìm thấy phần đánh dấu cấu trúc thư mục trong README.md');
    process.exit(1);
  }

  content = content.replace(regex, `$1${folderTree}$3`);
  fs.writeFileSync(readmePath, content, 'utf-8');
  console.log('Cập nhật sơ đồ cấu trúc thư mục vào README.md thành công!');
}

updateReadme();
