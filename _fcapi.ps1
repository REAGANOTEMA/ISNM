$p='C:\xampp\htdocs\ISNM\frontend\src\services\api\client.ts'
$s=Get-Content $p -Raw
$old = @"
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const clean = '/' + path.replace(/^\//, '');
  const candidates = apiCandidates(clean);
  let lastError: unknown = null;

  for (let i = 0; i < candidates.length; i++) {
    const url = candidates[i];
"@
$new = @"
function toQueryRoute(url: string): string | null {
  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'http://localhost';
    const u = new URL(url, base);
    const m = u.pathname.match(/^(.*\/api)\/([^\/?#]+)\/([^\/?#]+?)(?:\.php)?\/?$/i);
    if (!m) return null;
    u.pathname = m[1] + '/index.php';
    u.searchParams.set('route', `${m[2]}/${m[3]}`);
    return u.toString();
  } catch { return null; }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const clean = '/' + path.replace(/^\//, '');
  const candidates = apiCandidates(clean);
  const expanded: string[] = [];
  for (const c of candidates) {
    expanded.push(c);
    const q = toQueryRoute(c);
    if (q) expanded.push(q);
  }
  const uniq = Array.from(new Set(expanded));
  let lastError: unknown = null;

  for (let i = 0; i < uniq.length; i++) {
    const url = uniq[i];
"@
if($s.Contains($old)){ $s=$s.Replace($old,$new); Set-Content $p -Value $s -Encoding UTF8 -NoNewline; 'ok' } else { 'NOT FOUND' }
