import codecs
import re

file_path = 'c:\\Users\\nkulu\\PAM\\pam-portal-v2.html'
with codecs.open(file_path, 'r', 'utf-8') as f:
    content = f.read()

rep = '''.login-left {
  flex: 1.1;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.login-left::before {
  content: "";
  position: absolute;
  inset: -10%;
  background: url('login-bg-v2.jpg') center/cover no-repeat;
  filter: brightness(0.85);
  animation: kenBurns 20s infinite alternate linear;
  z-index: -1;
}

@keyframes kenBurns {
  0% { transform: scale(1); }
  100% { transform: scale(1.15); }
}'''

content = re.sub(r'\.login-left\s*\{[^}]+\}', rep, content, count=1)

with codecs.open(file_path, 'w', 'utf-8') as f:
    f.write(content)

print('Base64 background replaced successfully.')
