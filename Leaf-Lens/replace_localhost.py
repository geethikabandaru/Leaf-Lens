import os
import glob

files = []
# walk to avoid node_modules
for root, dirs, fnames in os.walk('.'):
    if 'node_modules' in dirs:
        dirs.remove('node_modules')
    if '.next' in dirs:
        dirs.remove('.next')
    if '.git' in dirs:
        dirs.remove('.git')
    for fname in fnames:
        if fname.endswith('.tsx') or fname.endswith('.ts') or fname.endswith('.py'):
            files.append(os.path.join(root, fname))

count = 0
for f in files:
    try:
        with open(f, 'r', encoding='utf-8') as file:
            content = file.read()
        if 'http://127.0.0.1:5000' in content:
            with open(f, 'w', encoding='utf-8') as file:
                file.write(content.replace('http://127.0.0.1:5000', 'http://127.0.0.1:5000'))
            count += 1
            print(f"Updated {f}")
    except Exception as e:
        print(f"Skipping {f} due to error: {e}")

print(f"Total files updated: {count}")
