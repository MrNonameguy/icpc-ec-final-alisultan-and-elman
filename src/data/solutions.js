// =========================================================
// Код решений для разборов задач (страница /achievements/:id).
// Ключ — идентификатор алгоритма, для каждого есть C++ и Python.
// Это реальные классические реализации из спортивного программирования.
// =========================================================

export const solutions = {
  'prefix-sums': {
    cpp: `// pref[i] — сумма первых i элементов
vector<long long> buildPrefix(const vector<long long>& a) {
    vector<long long> pref(a.size() + 1, 0);
    for (size_t i = 0; i < a.size(); i++)
        pref[i + 1] = pref[i] + a[i];
    return pref;
}

// сумма на отрезке [l, r] (индексы с 1) за O(1)
long long rangeSum(const vector<long long>& pref, int l, int r) {
    return pref[r] - pref[l - 1];
}`,
    python: `def build_prefix(a):
    pref = [0] * (len(a) + 1)
    for i, x in enumerate(a):
        pref[i + 1] = pref[i] + x
    return pref


def range_sum(pref, l, r):
    # сумма на отрезке [l, r] (индексы с 1) за O(1)
    return pref[r] - pref[l - 1]`,
  },

  'binary-search-answer': {
    cpp: `// can(T): успеют ли машины сделать k деталей за время T
bool can(const vector<long long>& t, long long k, long long T) {
    long long made = 0;
    for (long long x : t) {
        made += T / x;
        if (made >= k) return true;
    }
    return false;
}

long long minTime(const vector<long long>& t, long long k) {
    long long lo = 0, hi = *min_element(t.begin(), t.end()) * k;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (can(t, k, mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
    python: `def can(t, k, T):
    # успеют ли машины сделать k деталей за время T
    return sum(T // x for x in t) >= k


def min_time(t, k):
    lo, hi = 0, min(t) * k
    while lo < hi:
        mid = (lo + hi) // 2
        if can(t, k, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
  },

  'bfs-grid': {
    cpp: `int countIslands(vector<string>& g) {
    int n = g.size(), m = g[0].size(), islands = 0;
    int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++) {
            if (g[i][j] != '#') continue;
            islands++;
            queue<pair<int, int>> q;
            q.push({i, j});
            g[i][j] = '.';  // помечаем клетку как посещённую
            while (!q.empty()) {
                auto [x, y] = q.front(); q.pop();
                for (int d = 0; d < 4; d++) {
                    int nx = x + dx[d], ny = y + dy[d];
                    if (nx >= 0 && nx < n && ny >= 0 && ny < m && g[nx][ny] == '#') {
                        g[nx][ny] = '.';
                        q.push({nx, ny});
                    }
                }
            }
        }
    return islands;
}`,
    python: `from collections import deque


def count_islands(g):
    n, m = len(g), len(g[0])
    seen = [[False] * m for _ in range(n)]
    islands = 0
    for i in range(n):
        for j in range(m):
            if g[i][j] != '#' or seen[i][j]:
                continue
            islands += 1
            seen[i][j] = True
            q = deque([(i, j)])
            while q:
                x, y = q.popleft()
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < n and 0 <= ny < m and g[nx][ny] == '#' and not seen[nx][ny]:
                        seen[nx][ny] = True
                        q.append((nx, ny))
    return islands`,
  },

  dijkstra: {
    cpp: `vector<long long> dijkstra(int s, const vector<vector<pair<int, int>>>& g) {
    vector<long long> dist(g.size(), LLONG_MAX);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    dist[s] = 0;
    pq.push({0, s});
    while (!pq.empty()) {
        auto [d, v] = pq.top(); pq.pop();
        if (d != dist[v]) continue;  // устаревшая запись в очереди
        for (auto [to, w] : g[v]) {
            if (dist[v] + w < dist[to]) {
                dist[to] = dist[v] + w;
                pq.push({dist[to], to});
            }
        }
    }
    return dist;
}`,
    python: `import heapq


def dijkstra(s, g):
    # g[v] — список пар (сосед, вес ребра)
    dist = [float('inf')] * len(g)
    dist[s] = 0
    pq = [(0, s)]
    while pq:
        d, v = heapq.heappop(pq)
        if d != dist[v]:
            continue  # устаревшая запись в очереди
        for to, w in g[v]:
            if d + w < dist[to]:
                dist[to] = d + w
                heapq.heappush(pq, (dist[to], to))
    return dist`,
  },

  lis: {
    cpp: `// НВП за O(n log n)
int lis(const vector<int>& a) {
    vector<int> tail;  // tail[k] — минимальный последний элемент НВП длины k + 1
    for (int x : a) {
        auto it = lower_bound(tail.begin(), tail.end(), x);
        if (it == tail.end()) tail.push_back(x);
        else *it = x;
    }
    return tail.size();
}`,
    python: `from bisect import bisect_left


def lis(a):
    # tail[k] — минимальный последний элемент НВП длины k + 1
    tail = []
    for x in a:
        i = bisect_left(tail, x)
        if i == len(tail):
            tail.append(x)
        else:
            tail[i] = x
    return len(tail)`,
  },

  'two-pointers-palindrome': {
    cpp: `bool isPalindrome(const string& s) {
    int l = 0, r = (int)s.size() - 1;
    while (l < r) {
        if (s[l] != s[r]) return false;
        l++, r--;
    }
    return true;
}`,
    python: `def is_palindrome(s):
    l, r = 0, len(s) - 1
    while l < r:
        if s[l] != s[r]:
            return False
        l += 1
        r -= 1
    return True`,
  },

  'prefix-function-period': {
    cpp: `vector<int> prefixFunction(const string& s) {
    int n = s.size();
    vector<int> pi(n, 0);
    for (int i = 1; i < n; i++) {
        int k = pi[i - 1];
        while (k > 0 && s[i] != s[k]) k = pi[k - 1];
        if (s[i] == s[k]) k++;
        pi[i] = k;
    }
    return pi;
}

int minPeriod(const string& s) {
    int n = s.size();
    int p = n - prefixFunction(s)[n - 1];
    return n % p == 0 ? p : n;
}`,
    python: `def prefix_function(s):
    pi = [0] * len(s)
    for i in range(1, len(s)):
        k = pi[i - 1]
        while k > 0 and s[i] != s[k]:
            k = pi[k - 1]
        if s[i] == s[k]:
            k += 1
        pi[i] = k
    return pi


def min_period(s):
    n = len(s)
    p = n - prefix_function(s)[-1]
    return p if n % p == 0 else n`,
  },

  'double-hash': {
    cpp: `const long long M1 = 1'000'000'007, M2 = 998'244'353, B = 131;

// количество вхождений p в t: двойной полиномиальный хеш
int countMatches(const string& t, const string& p) {
    int n = t.size(), m = p.size();
    if (m > n) return 0;
    long long hp1 = 0, hp2 = 0, ht1 = 0, ht2 = 0, pw1 = 1, pw2 = 1;
    for (int i = 0; i < m; i++) {
        hp1 = (hp1 * B + p[i]) % M1;
        hp2 = (hp2 * B + p[i]) % M2;
        ht1 = (ht1 * B + t[i]) % M1;
        ht2 = (ht2 * B + t[i]) % M2;
        if (i > 0) pw1 = pw1 * B % M1, pw2 = pw2 * B % M2;
    }
    int count = (hp1 == ht1 && hp2 == ht2);
    for (int i = m; i < n; i++) {
        // убираем символ t[i - m] и добавляем t[i]
        ht1 = ((ht1 - t[i - m] * pw1 % M1 + M1) * B + t[i]) % M1;
        ht2 = ((ht2 - t[i - m] * pw2 % M2 + M2) * B + t[i]) % M2;
        count += (hp1 == ht1 && hp2 == ht2);
    }
    return count;
}`,
    python: `M1, M2, B = 1_000_000_007, 998_244_353, 131


def count_matches(t, p):
    # количество вхождений p в t: двойной полиномиальный хеш
    n, m = len(t), len(p)
    if m > n:
        return 0
    hp1 = hp2 = ht1 = ht2 = 0
    for i in range(m):
        hp1 = (hp1 * B + ord(p[i])) % M1
        hp2 = (hp2 * B + ord(p[i])) % M2
        ht1 = (ht1 * B + ord(t[i])) % M1
        ht2 = (ht2 * B + ord(t[i])) % M2
    pw1, pw2 = pow(B, m - 1, M1), pow(B, m - 1, M2)
    count = int(hp1 == ht1 and hp2 == ht2)
    for i in range(m, n):
        ht1 = ((ht1 - ord(t[i - m]) * pw1) * B + ord(t[i])) % M1
        ht2 = ((ht2 - ord(t[i - m]) * pw2) * B + ord(t[i])) % M2
        count += hp1 == ht1 and hp2 == ht2
    return count`,
  },

  shoelace: {
    cpp: `// удвоенная площадь многоугольника — целое число, считаем без double
long long doubledArea(const vector<pair<long long, long long>>& p) {
    long long s = 0;
    int n = p.size();
    for (int i = 0; i < n; i++) {
        auto [x1, y1] = p[i];
        auto [x2, y2] = p[(i + 1) % n];
        s += x1 * y2 - x2 * y1;
    }
    return llabs(s);  // площадь = doubledArea / 2
}`,
    python: `def doubled_area(p):
    # удвоенная площадь многоугольника по формуле шнурования
    s = 0
    n = len(p)
    for i in range(n):
        x1, y1 = p[i]
        x2, y2 = p[(i + 1) % n]
        s += x1 * y2 - x2 * y1
    return abs(s)  # площадь = doubled_area / 2`,
  },

  'coin-change': {
    cpp: `// dp[x] — минимальное число монет, чтобы набрать сумму x
int minCoins(const vector<int>& coins, int target) {
    const int INF = 1e9;
    vector<int> dp(target + 1, INF);
    dp[0] = 0;
    for (int x = 1; x <= target; x++)
        for (int c : coins)
            if (c <= x && dp[x - c] + 1 < dp[x])
                dp[x] = dp[x - c] + 1;
    return dp[target] == INF ? -1 : dp[target];
}`,
    python: `def min_coins(coins, target):
    # dp[x] — минимальное число монет, чтобы набрать сумму x
    INF = float('inf')
    dp = [0] + [INF] * target
    for x in range(1, target + 1):
        for c in coins:
            if c <= x and dp[x - c] + 1 < dp[x]:
                dp[x] = dp[x - c] + 1
    return -1 if dp[target] == INF else dp[target]`,
  },

  knapsack: {
    cpp: `// dp[w] — максимальная ценность при суммарном весе не больше w
int knapsack(const vector<int>& weight, const vector<int>& value, int W) {
    vector<int> dp(W + 1, 0);
    for (size_t i = 0; i < weight.size(); i++)
        for (int w = W; w >= weight[i]; w--)  // обратный порядок: предмет берём один раз
            dp[w] = max(dp[w], dp[w - weight[i]] + value[i]);
    return dp[W];
}`,
    python: `def knapsack(weight, value, W):
    # dp[w] — максимальная ценность при суммарном весе не больше w
    dp = [0] * (W + 1)
    for wi, vi in zip(weight, value):
        for w in range(W, wi - 1, -1):  # обратный порядок: предмет берём один раз
            dp[w] = max(dp[w], dp[w - wi] + vi)
    return dp[W]`,
  },

  dsu: {
    cpp: `struct DSU {
    vector<int> parent, size;
    DSU(int n) : parent(n), size(n, 1) {
        iota(parent.begin(), parent.end(), 0);
    }
    int find(int v) {  // сжатие путей
        return parent[v] == v ? v : parent[v] = find(parent[v]);
    }
    bool unite(int a, int b) {  // объединение по размеру
        a = find(a), b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) swap(a, b);
        parent[b] = a;
        size[a] += size[b];
        return true;
    }
};`,
    python: `class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, v):
        root = v
        while self.parent[root] != root:
            root = self.parent[root]
        while self.parent[v] != root:  # сжатие путей
            self.parent[v], v = root, self.parent[v]
        return root

    def unite(self, a, b):  # объединение по размеру
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        return True`,
  },

  kahn: {
    cpp: `// порядок вершин или пустой вектор, если в графе есть цикл
vector<int> topoSort(const vector<vector<int>>& g) {
    int n = g.size();
    vector<int> indeg(n, 0), order;
    for (int v = 0; v < n; v++)
        for (int to : g[v]) indeg[to]++;
    queue<int> q;
    for (int v = 0; v < n; v++)
        if (indeg[v] == 0) q.push(v);
    while (!q.empty()) {
        int v = q.front(); q.pop();
        order.push_back(v);
        for (int to : g[v])
            if (--indeg[to] == 0) q.push(to);
    }
    if ((int)order.size() != n) order.clear();
    return order;
}`,
    python: `from collections import deque


def topo_sort(g):
    # порядок вершин или пустой список, если в графе есть цикл
    n = len(g)
    indeg = [0] * n
    for v in range(n):
        for to in g[v]:
            indeg[to] += 1
    q = deque(v for v in range(n) if indeg[v] == 0)
    order = []
    while q:
        v = q.popleft()
        order.append(v)
        for to in g[v]:
            indeg[to] -= 1
            if indeg[to] == 0:
                q.append(to)
    return order if len(order) == n else []`,
  },

  'sparse-table': {
    cpp: `struct SparseTable {
    vector<vector<int>> st;
    vector<int> lg;
    SparseTable(const vector<int>& a) {
        int n = a.size();
        lg.assign(n + 1, 0);
        for (int i = 2; i <= n; i++) lg[i] = lg[i / 2] + 1;
        st.assign(lg[n] + 1, a);
        for (int k = 1; k <= lg[n]; k++)
            for (int i = 0; i + (1 << k) <= n; i++)
                st[k][i] = min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);
    }
    int query(int l, int r) {  // минимум на [l, r] за O(1)
        int k = lg[r - l + 1];
        return min(st[k][l], st[k][r - (1 << k) + 1]);
    }
};`,
    python: `class SparseTable:
    def __init__(self, a):
        n = len(a)
        self.lg = [0] * (n + 1)
        for i in range(2, n + 1):
            self.lg[i] = self.lg[i // 2] + 1
        self.st = [a[:]]
        k = 1
        while (1 << k) <= n:
            prev, half = self.st[-1], 1 << (k - 1)
            self.st.append([min(prev[i], prev[i + half]) for i in range(n - (1 << k) + 1)])
            k += 1

    def query(self, l, r):  # минимум на [l, r] за O(1)
        k = self.lg[r - l + 1]
        return min(self.st[k][l], self.st[k][r - (1 << k) + 1])`,
  },

  fenwick: {
    cpp: `struct Fenwick {
    int n;
    vector<long long> t;
    Fenwick(int n) : n(n), t(n + 1, 0) {}
    void add(int i, long long delta) {  // индексы с 1
        for (; i <= n; i += i & -i) t[i] += delta;
    }
    long long sum(int i) {  // сумма на [1, i]
        long long s = 0;
        for (; i > 0; i -= i & -i) s += t[i];
        return s;
    }
    long long sum(int l, int r) { return sum(r) - sum(l - 1); }
};`,
    python: `class Fenwick:
    def __init__(self, n):
        self.n = n
        self.t = [0] * (n + 1)

    def add(self, i, delta):  # индексы с 1
        while i <= self.n:
            self.t[i] += delta
            i += i & -i

    def prefix(self, i):  # сумма на [1, i]
        s = 0
        while i > 0:
            s += self.t[i]
            i -= i & -i
        return s

    def range_sum(self, l, r):
        return self.prefix(r) - self.prefix(l - 1)`,
  },

  'segment-tree-min': {
    cpp: `// нерекурсивное дерево отрезков на минимум
struct SegTree {
    int n;
    vector<int> t;
    SegTree(const vector<int>& a) : n(a.size()), t(2 * a.size()) {
        for (int i = 0; i < n; i++) t[n + i] = a[i];
        for (int i = n - 1; i > 0; i--) t[i] = min(t[2 * i], t[2 * i + 1]);
    }
    void update(int pos, int value) {
        for (t[pos += n] = value; pos > 1; pos /= 2)
            t[pos / 2] = min(t[pos], t[pos ^ 1]);
    }
    int query(int l, int r) {  // минимум на [l, r)
        int res = INT_MAX;
        for (l += n, r += n; l < r; l /= 2, r /= 2) {
            if (l & 1) res = min(res, t[l++]);
            if (r & 1) res = min(res, t[--r]);
        }
        return res;
    }
};`,
    python: `class SegTree:
    # нерекурсивное дерево отрезков на минимум
    def __init__(self, a):
        self.n = len(a)
        self.t = [0] * self.n + list(a)
        for i in range(self.n - 1, 0, -1):
            self.t[i] = min(self.t[2 * i], self.t[2 * i + 1])

    def update(self, pos, value):
        pos += self.n
        self.t[pos] = value
        while pos > 1:
            self.t[pos // 2] = min(self.t[pos], self.t[pos ^ 1])
            pos //= 2

    def query(self, l, r):  # минимум на [l, r)
        res = float('inf')
        l += self.n
        r += self.n
        while l < r:
            if l & 1:
                res = min(res, self.t[l])
                l += 1
            if r & 1:
                r -= 1
                res = min(res, self.t[r])
            l //= 2
            r //= 2
        return res`,
  },

  'sieve-twins': {
    cpp: `// количество пар простых-близнецов (p, p + 2), где p + 2 <= n
int countTwinPrimes(int n) {
    vector<bool> isPrime(n + 1, true);
    isPrime[0] = false;
    if (n >= 1) isPrime[1] = false;
    for (int i = 2; 1LL * i * i <= n; i++)
        if (isPrime[i])
            for (int j = i * i; j <= n; j += i) isPrime[j] = false;
    int pairs = 0;
    for (int p = 2; p + 2 <= n; p++)
        if (isPrime[p] && isPrime[p + 2]) pairs++;
    return pairs;
}`,
    python: `def count_twin_primes(n):
    # количество пар простых-близнецов (p, p + 2), где p + 2 <= n
    is_prime = [True] * (n + 1)
    is_prime[0] = False
    if n >= 1:
        is_prime[1] = False
    i = 2
    while i * i <= n:
        if is_prime[i]:
            for j in range(i * i, n + 1, i):
                is_prime[j] = False
        i += 1
    return sum(1 for p in range(2, n - 1) if is_prime[p] and is_prime[p + 2])`,
  },

  binpow: {
    cpp: `// a^b mod m за O(log b)
long long binpow(long long a, long long b, long long m) {
    long long res = 1;
    a %= m;
    while (b > 0) {
        if (b & 1) res = res * a % m;
        a = a * a % m;
        b >>= 1;
    }
    return res;
}`,
    python: `def binpow(a, b, m):
    # a^b mod m за O(log b); встроенный аналог — pow(a, b, m)
    res = 1
    a %= m
    while b > 0:
        if b & 1:
            res = res * a % m
        a = a * a % m
        b >>= 1
    return res`,
  },

  gcd: {
    cpp: `// алгоритм Евклида
long long gcd(long long a, long long b) {
    while (b != 0) {
        long long r = a % b;
        a = b;
        b = r;
    }
    return a;
}

long long lcm(long long a, long long b) {
    return a / gcd(a, b) * b;
}`,
    python: `def gcd(a, b):
    # алгоритм Евклида
    while b:
        a, b = b, a % b
    return a


def lcm(a, b):
    return a // gcd(a, b) * b`,
  },
};
