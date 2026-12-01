import sys
import os
spec = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "specs", "2026-12-01-tasarim-uygulama-ve-kod-iyilestirme.md")
row = sys.argv[1].strip()
s = open(spec).read()
start = s.index("## 6. Faz kaydı")
end = s.index("\n---", start)
block = s[start:end].rstrip("\n")
s = s[:start] + block + "\n" + row + "\n" + s[end:]
open(spec, "w").write(s)
print("ok")
