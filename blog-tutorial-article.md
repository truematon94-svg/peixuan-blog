## 如何从 0 搭建起自己的博客？

这是一篇想把「从零到上线」每一步都讲清楚的长文。

我不打算只给你一堆命令让你照着敲，而是想把背后的**为什么**讲明白：为什么要选这套技术栈、一个请求从前端到后端到底走了哪些环节、Vercel 和 GitHub 到底在帮你做什么、Supabase 又替你省掉了什么。因为命令会过时，但**链路和取舍的思路不会过时**。

这篇博客本身，就是用下面这套方案搭出来的。你现在看到的这个站，跑在 Next.js 上，数据存在 Supabase 里，代码放在 GitHub，最后部署在 Vercel。我们一步一步把它拆开。

---

## 一、先想清楚：一个「博客」到底需要什么？

动手写代码之前，先把需求列出来。一个个人博客，本质上要解决这几件事：

1. **有内容**：文章得存在某个地方，而不是写死在代码里。
2. **有页面**：有人访问时，能把文章展示成好看的网页。
3. **能更新**：你自己能方便地写新文章、改旧文章，而不是每次改个错别字都要改代码重新部署。
4. **能上线**：全世界的人都能通过一个网址访问到。
5. **有交互**（可选）：留言、评论、点赞、登录、后台管理。

这五件事，对应到技术上就是五块拼图：

- 内容存储 → **数据库**
- 页面展示 → **前端 / 服务端渲染**
- 内容管理 → **后台 + 认证（登录）**
- 上线访问 → **托管平台 + 域名**
- 交互逻辑 → **后端接口 / 服务端函数**

你会发现，一个「看起来只是个博客」的东西，其实已经是一个**完整的全栈应用**了。区别只在于，个人博客的规模很小，所以我们可以在「够用」和「简单」之间找一个平衡点，而不是一上来就上微服务。

---

## 二、建站方案那么多，怎么选？

这是最容易被劝退的一步——因为选择实在太多了。我把常见的几条路按「从轻到重」排一下，你就知道该站在哪里了。

[[img:blog-stack-compare.svg]]

### 1. 纯静态站（Hexo / Hugo / Jekyll）

- **原理**：你在本地用 Markdown 写文章，一条命令把所有文章「编译」成静态 HTML 文件，再把这一堆文件扔到 GitHub Pages 或 Vercel 上。
- **优点**：快、免费、几乎没有运维负担，也不怕被攻击（没有数据库可攻击）。
- **缺点**：没有「后台」。写文章要在本地命令行里操作，改完还得重新生成、重新部署。想加评论、登录、相册、后台管理，都得靠第三方服务拼凑。
- **适合**：只想安安静静写文字、不折腾功能的人。

### 2. WordPress（内容管理系统 / CMS）

- **原理**：装一个 PHP 程序，自带一个可视化后台，你在浏览器里点几下就能发文章、换主题、装插件。
- **优点**：对非程序员最友好，生态极大，什么功能都有现成插件。
- **缺点**：需要买服务器或虚拟主机，PHP + MySQL 环境要自己维护，安全问题多（老版本漏洞频出），想深度自定义得学 PHP。
- **适合**：完全不写代码、但需要一个功能齐全的网站的人。

### 3. 全栈框架 + 后端即服务（Next.js + Supabase）——**我们选这个**

- **原理**：用一个现代框架（Next.js）同时写前端和后端，数据、登录、图片存储全部交给一个「后端即服务」平台（Supabase），部署交给 Vercel。
- **优点**：前后端用同一门语言（TypeScript），类型全程可追溯；SSR 快、对 SEO 友好；Supabase 免费给 Postgres + 认证 + 存储；Vercel 连 GitHub 自动部署，`git push` 即上线。
- **缺点**：要会写代码，对新手有学习曲线。
- **适合**：想真正学会「网站是怎么跑起来的」、想自由定制的人。

### 4. 前后端完全分离 + 自己管服务器（Django/Spring + React/Vue）

- **原理**：前端和后端是两个独立项目，后端自己写 API，数据库自己装，服务器自己租自己配 Nginx。
- **优点**：自由度最大，能应对复杂业务，也是企业级项目的标准做法。
- **缺点**：运维成本高，对个人博客来说属于「杀鸡用牛刀」。

**我们为什么选第三种？** 三条理由：

1. **想学会，而不只是「用现成的」**。纯静态站和 WordPress 都太「黑盒」了，点几下鼠标就把事办了，但你没搞懂背后发生了什么。Next.js 会逼你把「数据从哪来、页面怎么渲染」想清楚。
2. **Supabase 把最脏最累的活免费干了**。自己搭后端最烦的就是数据库、用户认证、文件存储这三样，Supabase 一揽子全给，还附赠行级安全（这个后面细讲，特别重要）。
3. **Vercel 让「上线」变成一行命令的事**。不用买服务器、不用配 Nginx、不用管 HTTPS 证书，push 一下代码就部署好了。

> 顺带说一句：这个博客其实**一开始是用 Django 写的**，后来迁移到了 Next.js。为什么要迁？因为 Django 那套要自己买服务器部署、自己配数据库和静态文件，运维成本对个人站来说太重了；而 Next.js + Supabase + Vercel 这条链路，能把「写完到上线」压缩到几分钟。这个迁移故事，其实也印证了上面的取舍逻辑。

---

## 三、认识这三样工具：GitHub、Vercel、Supabase

在开始写代码前，先把三个「平台」的角色搞清楚。很多新手卡住，是因为分不清「哪个平台在干哪件事」。

[[img:blog-architecture.svg]]

### 1. GitHub —— 代码的「仓库」和「版本时间机器」

GitHub 存的是你的**源代码**，并且记录每一次修改的历史。

- 你每完成一个功能，就做一次 `git commit`（提交），相当于给代码拍一张快照。
- `git push` 是把本地的快照同步到 GitHub 的云端仓库。
- 万一改坏了，可以随时 `git checkout` 回到任意一个历史版本。

它**不负责运行**你的网站，它只是一个「代码存放地」。但它有个关键作用：**它是后续自动部署的触发器**——你 push 一下，Vercel 就知道「代码更新了，该重新部署了」。

### 2. Vercel —— 帮你「跑起来」和「发出去」

Vercel 托管的是你网站的**运行时**。

- 它从 GitHub 拉取你的代码，执行构建（把 Next.js 编译成可部署的产物），然后放到全球的 CDN 上。
- 它自动配好 HTTPS 证书、自动做全球加速、自动处理服务端渲染。
- 最关键的一点：**它和 GitHub 联动**。你在 Vercel 里「Import」一个 GitHub 仓库，之后每次 push，Vercel 就自动重新构建、自动上线，你什么都不用做。

> 一句话记忆：**GitHub 管代码，Vercel 管运行。** 你写代码 → push 到 GitHub → Vercel 自动部署 → 全世界可访问。

### 3. Supabase —— 你的「后端」和「数据库」

Supabase 是开源的「后端即服务」，对标 Firebase。它提供四样东西：

1. **PostgreSQL 数据库**：存文章、留言等结构化数据。
2. **Auth 认证**：管理用户注册、登录，发 JWT 令牌。
3. **Storage 存储**：存图片等文件，返回可公开访问的 URL。
4. **RLS 行级安全**：在数据库层面控制「谁能读、谁能写」。

很多人一听到「数据库」就头大，但 Supabase 把它包装得很友好——你甚至可以像用 Excel 一样在网页后台直接改数据（Table Editor）。

---

## 四、搭起来：从零到「Hello World」

现在动手。整个过程我分成几个阶段，每个阶段你都能得到一个「看得见」的结果。

### 第 1 步：初始化 Next.js 项目

```bash
# 用官方脚手架创建项目，App Router 是新一代的路由方式
npx create-next-app@latest my-blog

# 进入项目，启动开发服务器
cd my-blog
npm run dev
```

打开 `http://localhost:3000`，你会看到一个 Next.js 的欢迎页。到这一步，你已经在本地把网站跑起来了——只不过它还很简陋。

几个关键概念先建立起来：

- **App Router 的「文件夹即路由」**：`app/page.tsx` 对应首页 `/`，`app/posts/page.tsx` 对应 `/posts`。文件放在哪，网址就是什么，非常直观。
- **`.tsx` 文件**：TypeScript + JSX，既能写逻辑又能写界面。`.tsx` 里的组件会被编译成 HTML 发给浏览器。
- **`npm run dev`**：开发模式，改代码自动热更新，所见即所得。

### 第 2 步：理解「服务端渲染」和「客户端组件」

这是 Next.js 最核心、也最容易懵的一个概念。先用一句话概括：

- **服务端组件（默认）**：在服务器上运行，可以读数据库、查文件，生成 HTML 后发给浏览器。适合「取数据、渲染内容」。
- **客户端组件（加 `'use client'`）**：在浏览器里运行，能处理点击、输入、状态。适合「交互」。

这个博客里，**文章列表页、文章详情页都是服务端组件**——它们去 Supabase 读数据，渲染成 HTML。而**写文章的编辑器、留言表单是客户端组件**——它们要响应用户的输入。

为什么要这么分？两个好处：

1. **快 + SEO 友好**：文章内容直接出现在 HTML 里，搜索引擎能抓到，首屏也快。
2. **安全**：数据库的读写只发生在服务端，浏览器永远拿不到数据库密钥。

### 第 3 步：接入 Supabase，让文章「活」起来

先安装 Supabase 的客户端库：

```bash
npm install @supabase/supabase-js
```

然后在 Supabase 官网注册一个项目，拿到两个东西：

- **Project URL**：你的数据库地址。
- **anon key**：公开的密钥（可以暴露在前端，但要配合 RLS 控制权限）。

把它们写进环境变量文件 `.env.local`：

```
NEXT_PUBLIC_SUPABASE_URL=https://你的项目.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon key
```

再写一个创建客户端的文件（`lib/supabase.ts`）：

```ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

接着建一张 `posts` 表。你可以直接在 Supabase 的 **SQL Editor** 里执行：

```sql
create table posts (
  id bigint generated by default as identity primary key,
  title text not null default '',
  text text not null default '',
  date_added timestamptz not null default now()
);
```

然后写一个读文章的函数（`lib/data.ts`）：

```ts
import { supabase } from './supabase';

export async function getPosts() {
  const { data } = await supabase
    .from('posts')
    .select('*')
    .order('date_added', { ascending: false });
  return data || [];
}
```

最后在首页组件里调用它，把文章渲染出来。到这一步，你已经打通了「数据库 → 服务端 → 页面」这条最核心的链路。

---

## 五、一个请求的完整旅程（重点，务必看懂）

很多教程只教你「怎么配」，不教你「发生了什么」。这一节我把「访客打开一篇文章」这件事，从头到尾走一遍。这是理解前后端的关键。

[[img:blog-request-flow.svg]]

**第 ① 步：浏览器发出请求。** 访客在地址栏输入 `/posts/8`，浏览器向服务器发一个 GET 请求。

**第 ② 步：服务端查数据库。** Next.js 的服务端组件收到请求，执行 `getPost(8)`，向 Supabase 发一条 SQL 查询。

**第 ③ 步：数据库返回数据。** Supabase 返回这一行的 `title`、`text` 等内容。

**第 ④ 步：服务端渲染 HTML。** 服务端把 Markdown 内容转成 HTML，拼进页面模板，生成完整的 HTML 字符串。

**第 ⑤ 步：浏览器渲染。** 浏览器收到 HTML，先显示出来；同时加载 JavaScript，完成「水合」（hydration），让页面「活」起来（能点击、能交互）；MathJax 再把公式渲染出来。

**第 ⑥ 步（可选）：客户端交互。** 比如访客提交一条留言，这时候是浏览器直接调 Supabase 的接口，不再经过服务端。

理解这条链路，你就明白了三件常被误解的事：

1. **「前端」和「后端」不是两个割裂的东西**，在 Next.js 里它们是同一套代码的不同执行环境。
2. **数据库密钥为什么安全**：因为读数据库发生在服务端（第 ② 步），浏览器只拿到渲染好的 HTML（第 ④ 步）。
3. **为什么 SSR 对博客重要**：文章内容在 HTML 里，而不是等 JS 跑起来才出现。

---

## 六、图片怎么办？Supabase Storage

博客不能只有文字，还得有图。图片是**文件**，不能塞进数据库的表里（虽然技术上可以，但很蠢），所以要用专门的**对象存储**。

Supabase 提供了 **Storage**，用法和「网盘」很像：

1. 建一个「桶」（bucket），比如叫 `blog-images`，设成公开可读。
2. 上传图片到桶里，得到一个公开 URL。
3. 文章里引用这个 URL。

我们封装了一个上传函数：

```ts
export async function uploadImage(file: File, folder = 'posts') {
  const path = `${folder}/${Date.now()}-${Math.random()}.png`;
  const { error } = await supabase.storage.from('blog-images').upload(path, file);
  if (error) return null;
  const { data } = supabase.storage.from('blog-images').getPublicUrl(path);
  return data?.publicUrl || null;
}
```

几个值得记住的点：

- **文件名要唯一**：用时间戳 + 随机数，避免同名覆盖。
- **分文件夹**：封面放 `covers/`，文章插图放 `posts/`，相册图放 `album/`，方便管理。
- **公开桶 vs 私有桶**：博客图片要公开可访问，所以用公开桶；如果存私密文件，就用私有桶 + 签名 URL。

> 为什么不用图床、不直接放在代码仓库里？图床（如七牛、OSS）当然也可以，但用 Supabase 的好处是「后端一体化」——数据、图片、登录都在一个地方，不用再注册第三个服务。而把图片放进 Git 仓库会导致仓库越来越大、clone 越来越慢，是反模式。

---

## 七、登录和权限：这节最容易被忽略，但最重要

「我怎么区分『访客』和『我自己』？」——答案不是「在前端写个 if 判断」，而是**认证 + 行级安全（RLS）**。

### 1. Auth 认证：你是谁

Supabase Auth 帮你管注册、登录、发令牌。我们的博客里，站主（你）用一个邮箱密码登录，登录成功后拿到一个 JWT 令牌。

```ts
const { error } = await supabase.auth.signInWithPassword({ email, password });
```

### 2. RLS 行级安全：你能干什么

这是 Supabase 最容易被新手忽略、却最关键的一环。**没有 RLS，你的数据库等于裸奔**——任何人都能用 anon key 直接读、甚至改你的全部数据。

RLS 的作用是：在**数据库层面**加一层规则，规定「谁」能对「哪些行」做「什么操作」。

比如我们的博客，规则是：

```sql
-- 任何人（包括没登录的访客）都能读文章
create policy "public_read_posts" on posts for select using (true);

-- 只有登录的人能改文章
create policy "auth_update_posts" on posts for update
  to authenticated using (true) with check (true);
```

**为什么这层安全必须放在数据库，而不是前端？** 因为前端代码是暴露在浏览器里的，任何人按 F12 都能看到、都能篡改。你哪怕在前端写一百个「只有管理员能点这个按钮」，别人绕过按钮直接调接口照样能改数据。而 RLS 是数据库的最后一道闸门，前端绕不过去。

> 一句话：**前端做体验，数据库做安全。** 前端的判断只是「礼貌」，RLS 才是「法律」。

### 3. 我们的完整策略

- 文章、相册、教育经历、个人新闻：**公开读**（`select using (true)`），**登录者写**（`to authenticated`）。
- 留言：**公开读 + 公开写**（游客能留言），但**只有登录者能删**。
- 文章的所有权：通过 `owner_id` 字段，只允许作者改自己的文章（`auth.uid() = owner_id`）。

---

## 八、部署上线：让全世界看到它

代码写好了，怎么变成「能访问的网址」？

### 1. 推到 GitHub

```bash
git init
git add .
git commit -m "我的第一个版本"
git remote add origin https://github.com/你的用户名/my-blog.git
git push -u origin main
```

### 2. 在 Vercel 里导入项目

- 登录 Vercel → **New Project** → 选择你的 GitHub 仓库 → Import。
- Vercel 会自动识别出「这是 Next.js 项目」，自动配好构建命令。
- 在 **Environment Variables** 里填上 `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY`（和本地 `.env.local` 一样）。
- 点 **Deploy**。

几十秒后，你会得到一个 `https://xxx.vercel.app` 的网址。**这就是你的博客的线上地址。**

### 3. 以后怎么更新？

不用再手动部署。以后你每次：

```bash
git add .
git commit -m "改了点什么"
git push
```

Vercel 就会**自动检测到 push、自动重新构建、自动上线**。你改个错别字、加篇文章、调个样式，push 一下，几十秒后线上就更新了。

> 这一步是我觉得整个方案里最爽的地方：它把「上线」从一件需要小心翼翼的事，变成了一件「顺手」的事。你只管写代码，剩下的交给管道。

### 4. 绑定自己的域名（可选）

`vercel.app` 够用，但想要 `peixuan.dev` 这种自己的域名，就去域名商买一个，然后在 Vercel 的 **Domains** 里添加，按提示配 DNS 即可。Vercel 会自动帮你签发 HTTPS 证书。

---

## 九、内容管理：我怎么方便地发文章？

到这里，网站能跑了，但「发文章」还是得改数据库或改代码。我们给它加了一个**在线写作后台**。

- **写文章**：`/posts/new` 页面，一个 Markdown 编辑器，写完直接发布到数据库。
- **改文章**：`/posts/[id]/edit`，回填旧内容，改完保存。
- **后台总控**：`/admin`，集中管理教育经历、论文、标签、相册、个人新闻等。

这套后台的价值在于：**内容的更新和代码的更新彻底解耦**。你发一篇新文章，只是在数据库里插一行数据，**不需要动代码、不需要重新部署**。只有「改功能、改样式」才需要 push 代码。

这也是「内容」和「程序」应该分开的体现——程序是骨架，内容是血肉，它们不该绑在一起。

---

## 十、Markdown 渲染与公式

博客里写数学公式是刚需，我们的方案是：

- **正文用 Markdown**：`## 标题`、`**加粗**`、`- 列表`、`> 引用`、` ``` ` 代码块。
- **公式用 LaTeX + MathJax**：`$...$` 行内公式，`$$...$$` 独立公式。

一个细节：MathJax 我们用的是**本地 vendor 文件**（放在 `/static/blogs/vendor/`），而不是走 CDN。原因有二：一是国内访问 CDN 偶尔不稳定，二是本地化加载更快、更可控。

```markdown
## 标题

正文 $e^{i\pi}+1=0$ 是行内公式。

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$
```

---

## 十一、踩过的坑（这些能帮你省很多时间）

1. **Windows 换行符**：Supabase 返回的文本带 `\r\n`，会导致 Markdown 按空行切分失败、公式和标题识别不出来。必须在渲染前先归一化换行符。

2. **`.single()` 抛异常**：Supabase 查询用 `.single()` 时，如果没查到数据会直接抛异常而不是返回 null，导致页面白屏。所有数据库函数都要包一层 try/catch 兜底。

3. **环境变量在服务端和客户端的区别**：`NEXT_PUBLIC_` 开头的变量会暴露到浏览器，**绝不能放 service key 或其它机密**；真正要保密的东西，只能用不带 `NEXT_PUBLIC_` 前缀的变量，且只在服务端读取。

4. **anon key 不是「密码」**：很多人以为 anon key 是秘密，其实它本来就是设计成可以暴露的。真正的安全靠 RLS，不靠藏 key。

5. **「本地改了线上没反应」**：十有八九是忘了 push。本地 `npm run dev` 看到的是本地效果，线上要等 push + Vercel 重新部署。别把这两个环境搞混。

---

## 十二、总结：一张图记住全貌

回到最开始的问题——「如何从 0 搭建自己的博客」。现在你可以用一张图回答：

[[img:blog-architecture.svg]]

- **写代码**：用 Next.js，前后端一体，TypeScript 全程类型安全。
- **存内容**：用 Supabase，数据库 + 图片 + 登录 + 安全一站搞定。
- **管版本**：用 GitHub，每次提交都是一次可回退的快照。
- **上线**：用 Vercel，push 即部署，全球 CDN 加速。

**数据流**（再看一眼那条链路）：

> 访客请求 → Vercel 分发 → Next.js 服务端查 Supabase → 渲染 HTML → 返回浏览器。

**这套方案学完之后，你得到的不只是一个博客，而是「一个现代全栈应用是怎么跑起来的」这个元能力。** 以后你要做个人主页、作品集、小工具，思路完全一样：选一个全栈框架 + 一个后端即服务 + 一个托管平台，把「内容、交互、上线」三件事分别交给最合适的工具。

---

## 附：截图占位清单（供你自己补图）

下面这些地方建议补上真实截图，会更直观。截完图后，用编辑器里的「插图」按钮上传，即可插入到对应位置：

- ① Supabase 项目控制台首页 —— 红框标出 Project URL 和 anon key 的位置
- ② SQL Editor 里执行建表语句 —— 显示 Success 的结果
- ③ Vercel 里 Import GitHub 仓库的界面
- ④ Vercel 部署完成后显示域名和 Deploy 成功的界面
- ⑤ 后台 /admin 的内容管理界面

> 小技巧：截图可以用系统自带工具（Windows 用 Win+Shift+S），然后在写文章编辑器的「插图」按钮里上传，得到 URL 后插入到对应段落即可。
