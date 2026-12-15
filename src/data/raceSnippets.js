// =========================================================
// Фрагменты настоящего кода для игры «Космическая гонка ракет».
// Классические алгоритмы спортивного программирования.
// Отступы — 4 пробела (в игре они пропускаются автоматически).
// =========================================================

export const raceSnippets = {
  cpp: [
    {
      id: 'cpp-lower-bound',
      title: 'Бинарный поиск (lower_bound)',
      code: `int lowerBound(vector<int>& a, int x) {
    int lo = 0, hi = a.size();
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
    },
    {
      id: 'cpp-dsu',
      title: 'Система непересекающихся множеств (DSU)',
      code: `int find(int v) {
    if (parent[v] == v) return v;
    return parent[v] = find(parent[v]);
}

void unite(int a, int b) {
    a = find(a), b = find(b);
    if (a != b) parent[b] = a;
}`,
    },
    {
      id: 'cpp-bfs',
      title: 'Обход в ширину (BFS)',
      code: `queue<int> q;
q.push(s);
dist[s] = 0;
while (!q.empty()) {
    int v = q.front(); q.pop();
    for (int to : g[v]) {
        if (dist[to] == -1) {
            dist[to] = dist[v] + 1;
            q.push(to);
        }
    }
}`,
    },
    {
      id: 'cpp-binpow',
      title: 'Быстрое возведение в степень',
      code: `long long binpow(long long a, long long b, long long m) {
    long long res = 1;
    a %= m;
    while (b > 0) {
        if (b & 1) res = res * a % m;
        a = a * a % m;
        b >>= 1;
    }
    return res;
}`,
    },
  ],
  python: [
    {
      id: 'py-sieve',
      title: 'Решето Эратосфена',
      code: `def sieve(n):
    is_prime = [True] * (n + 1)
    is_prime[0] = is_prime[1] = False
    for i in range(2, int(n ** 0.5) + 1):
        if is_prime[i]:
            for j in range(i * i, n + 1, i):
                is_prime[j] = False
    return is_prime`,
    },
    {
      id: 'py-gcd',
      title: 'НОД и НОК',
      code: `def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

def lcm(a, b):
    return a // gcd(a, b) * b`,
    },
    {
      id: 'py-prefix',
      title: 'Префиксные суммы',
      code: `n = int(input())
a = list(map(int, input().split()))
pref = [0] * (n + 1)
for i in range(n):
    pref[i + 1] = pref[i] + a[i]
print(pref[n])`,
    },
    {
      id: 'py-bfs',
      title: 'Обход в ширину (BFS)',
      code: `from collections import deque

def bfs(g, s):
    dist = [-1] * len(g)
    dist[s] = 0
    q = deque([s])
    while q:
        v = q.popleft()
        for to in g[v]:
            if dist[to] == -1:
                dist[to] = dist[v] + 1
                q.append(to)
    return dist`,
    },
  ],
};
