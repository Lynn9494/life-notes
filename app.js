/**
 * @file 页面渲染与交互逻辑（纯静态）
 * @description
 * - 首页：最新记录混排
 * - 栏目页：按栏目筛选 + 标签筛选 + 关键词搜索
 * - 详情页：图集切换 + 元信息 + 正文 + 评论（localStorage 持久化）
 */

/* global window, document */

(function () {
  "use strict";

  /**
   * @typedef {"home"|"category"|"item"} PageKind
   */

  /**
   * @typedef {"recipes"|"travel"|"birds"|"plants"} Category
   */

  /**
   * @typedef ItemMeta
   * @property {string=} date
   * @property {string=} place
   * @property {string[]=} tags
   * @property {string=} mood
   * @property {string=} duration
   * @property {string=} difficulty
   * @property {string=} habitat
   */

  /**
   * @typedef ItemSection
   * @property {string} title
   * @property {string[]} paragraphs
   */

  /**
   * @typedef Item
   * @property {string} id
   * @property {Category} category
   * @property {string} title
   * @property {string} summary
   * @property {string} cover
   * @property {string[]} images
   * @property {ItemMeta} meta
   * @property {ItemSection[]} content
   */

  /**
   * @typedef Comment
   * @property {string} id
   * @property {string} author
   * @property {string} text
   * @property {string} createdAt ISO 时间
   */

  /**
   * 安全获取元素
   * @template {HTMLElement} T
   * @param {string} id
   * @returns {T}
   */
  function mustGet(id) {
    const el = /** @type {T|null} */ (document.getElementById(id));
    if (!el) throw new Error(`找不到元素 #${id}`);
    return el;
  }

  /**
   * 读取查询参数
   * @returns {URLSearchParams}
   */
  function qs() {
    return new URLSearchParams(window.location.search);
  }

  /**
   * HTML 转义
   * @param {string} s
   * @returns {string}
   */
  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * 格式化日期（尽量本地化）
   * @param {string} iso
   * @returns {string}
   */
  function fmtDate(iso) {
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso;
      return d.toLocaleDateString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit" });
    } catch {
      return iso;
    }
  }

  /**
   * 生成类目链接
   * @param {Category} c
   * @returns {string}
   */
  function categoryHref(c) {
    return `./category.html?c=${encodeURIComponent(c)}`;
  }

  /**
   * 生成详情链接
   * @param {string} id
   * @returns {string}
   */
  function itemHref(id) {
    return `./item.html?id=${encodeURIComponent(id)}`;
  }

  /**
   * 读取全量数据
   * @returns {{ITEMS: Item[], CATEGORY_LABELS: Record<Category, string>, CATEGORY_TAGLINES: Record<Category, string>}}
   */
  function data() {
    const d = /** @type {any} */ (window.AppData);
    if (!d || !Array.isArray(d.ITEMS)) {
      throw new Error("缺少 window.AppData，请确认已加载 assets/data.js");
    }
    return d;
  }

  /**
   * 设置页脚年份
   */
  function setYear() {
    const y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  /**
   * 根据当前类目设置导航高亮
   * @param {Category=} c
   */
  function setActiveNav(c) {
    const links = document.querySelectorAll("[data-nav]");
    links.forEach((el) => {
      const a = /** @type {HTMLAnchorElement} */ (el);
      const key = /** @type {Category} */ (a.getAttribute("data-nav") || "");
      a.classList.toggle("is-active", Boolean(c && key === c));
    });
  }

  /**
   * 生成卡片 HTML
   * @param {Item} item
   * @returns {string}
   */
  function renderCard(item) {
    const tags = (item.meta.tags || []).slice(0, 4).map((t) => `<span class="tag">${esc(t)}</span>`).join("");
    const place = item.meta.place ? `<span class="tag">📍 ${esc(item.meta.place)}</span>` : "";
    const date = item.meta.date ? `<span class="tag">🗓️ ${esc(fmtDate(item.meta.date))}</span>` : "";
    return `
      <article class="card">
        <a class="card__media" href="${itemHref(item.id)}" aria-label="${esc(item.title)}"
           style="background-image:url('${esc(item.cover)}')"></a>
        <div class="card__body">
          <h3 class="card__title"><a href="${itemHref(item.id)}">${esc(item.title)}</a></h3>
          <p class="card__desc">${esc(item.summary)}</p>
          <div class="tags" aria-label="标签">
            ${place}${date}${tags}
          </div>
        </div>
      </article>
    `;
  }

  /**
   * 收集所有标签（用于栏目页下拉）
   * @param {Item[]} items
   * @returns {string[]}
   */
  function collectTags(items) {
    const set = new Set();
    items.forEach((it) => (it.meta.tags || []).forEach((t) => set.add(t)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "zh-CN"));
  }

  /**
   * 获取某条 Item
   * @param {string} id
   * @returns {Item | undefined}
   */
  function findItem(id) {
    const { ITEMS } = data();
    return ITEMS.find((x) => x.id === id);
  }

  /**
   * 排序：按 meta.date 倒序（缺失日期的排后）
   * @param {Item[]} items
   * @returns {Item[]}
   */
  function sortByDateDesc(items) {
    return items.slice().sort((a, b) => {
      const ad = a.meta.date ? new Date(a.meta.date).getTime() : -Infinity;
      const bd = b.meta.date ? new Date(b.meta.date).getTime() : -Infinity;
      return bd - ad;
    });
  }

  /**
   * 本地存储 key
   * @param {string} itemId
   * @returns {string}
   */
  function commentsKey(itemId) {
    return `comments:${itemId}`;
  }

  /**
   * 读取评论
   * @param {string} itemId
   * @returns {Comment[]}
   */
  function loadComments(itemId) {
    try {
      const raw = window.localStorage.getItem(commentsKey(itemId));
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr
        .filter((x) => x && typeof x.text === "string")
        .map((x) => ({
          id: String(x.id || cryptoFallbackId()),
          author: String(x.author || "匿名"),
          text: String(x.text || ""),
          createdAt: String(x.createdAt || new Date().toISOString()),
        }));
    } catch {
      return [];
    }
  }

  /**
   * 写入评论
   * @param {string} itemId
   * @param {Comment[]} comments
   */
  function saveComments(itemId, comments) {
    window.localStorage.setItem(commentsKey(itemId), JSON.stringify(comments));
  }

  /**
   * 生成 ID（优先 crypto.randomUUID）
   * @returns {string}
   */
  function cryptoFallbackId() {
    // Safari 旧版本可能没有 randomUUID
    const c = /** @type {any} */ (window.crypto);
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
    return `c_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
  }

  /**
   * 首页渲染
   */
  function bootHome() {
    const { ITEMS } = data();
    const grid = mustGet("latestGrid");
    const latest = sortByDateDesc(ITEMS).slice(0, 9);
    grid.innerHTML = latest.map(renderCard).join("");
  }

  /**
   * 栏目页渲染
   */
  function bootCategory() {
    const { ITEMS, CATEGORY_LABELS, CATEGORY_TAGLINES } = data();
    const c = /** @type {Category|null} */ (qs().get("c"));
    const category = c && CATEGORY_LABELS[c] ? c : "travel";
    setActiveNav(category);

    const title = mustGet("title");
    const subtitle = mustGet("subtitle");
    title.textContent = CATEGORY_LABELS[category];
    subtitle.textContent = CATEGORY_TAGLINES[category];

    /** @type {Item[]} */
    const inCategory = ITEMS.filter((x) => x.category === category);

    const tagSelect = /** @type {HTMLSelectElement} */ (mustGet("tag"));
    const qInput = /** @type {HTMLInputElement} */ (mustGet("q"));
    const grid = mustGet("grid");
    const empty = mustGet("empty");
    const count = mustGet("count");

    // 填充标签下拉
    collectTags(inCategory).forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t;
      opt.textContent = t;
      tagSelect.appendChild(opt);
    });

    /**
     * 执行筛选并渲染
     */
    function render() {
      const q = qInput.value.trim();
      const tag = tagSelect.value.trim();
      const qLower = q.toLowerCase();

      const filtered = inCategory.filter((it) => {
        const tags = it.meta.tags || [];
        const inTag = !tag || tags.includes(tag);
        if (!inTag) return false;
        if (!q) return true;

        const hay = [
          it.title,
          it.summary,
          it.meta.place || "",
          (it.meta.tags || []).join(" "),
          it.content.map((s) => `${s.title} ${s.paragraphs.join(" ")}`).join(" "),
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(qLower);
      });

      const sorted = sortByDateDesc(filtered);
      grid.innerHTML = sorted.map(renderCard).join("");
      count.textContent = `共 ${sorted.length} 条`;
      empty.hidden = sorted.length !== 0;
    }

    qInput.addEventListener("input", render);
    tagSelect.addEventListener("change", render);

    // 初始渲染
    render();
  }

  /**
   * 详情页渲染：图集/信息/评论
   */
  function bootItem() {
    const { CATEGORY_LABELS } = data();
    const id = qs().get("id") || "";
    const item = findItem(id);
    if (!item) {
      mustGet("title").textContent = "找不到这条记录";
      mustGet("subtitle").textContent = "可能是链接过期或 id 不存在。";
      const gallery = document.getElementById("gallery");
      if (gallery) gallery.innerHTML = "";
      const meta = document.getElementById("meta");
      if (meta) meta.innerHTML = "";
      const content = document.getElementById("content");
      if (content) content.innerHTML = "";
      return;
    }

    setActiveNav(item.category);
    document.title = `${item.title} · 自然生活记录`;

    mustGet("crumbs").innerHTML = `<a href="${categoryHref(item.category)}">${esc(CATEGORY_LABELS[item.category])}</a> <span aria-hidden="true">/</span> <span>${esc(item.title)}</span>`;
    mustGet("title").textContent = item.title;
    mustGet("subtitle").textContent = item.summary;
    const backLink = /** @type {HTMLAnchorElement} */ (mustGet("backLink"));
    backLink.href = categoryHref(item.category);
    backLink.textContent = `返回${CATEGORY_LABELS[item.category]}`;

    // 图集
    const gallery = mustGet("gallery");
    const images = (item.images && item.images.length ? item.images : [item.cover]).slice(0, 6);
    let activeIdx = 0;
    const mainId = "galleryMain";

    /**
     * @param {number} idx
     */
    function setActive(idx) {
      activeIdx = Math.max(0, Math.min(images.length - 1, idx));
      const main = document.getElementById(mainId);
      if (main) {
        /** @type {HTMLElement} */ (main).style.backgroundImage = `url('${images[activeIdx]}')`;
      }
      document.querySelectorAll(".thumb").forEach((el, i) => {
        el.classList.toggle("is-active", i === activeIdx);
      });
    }

    gallery.innerHTML = `
      <div id="${mainId}" class="gallery__main" role="img" aria-label="${esc(item.title)}"
        style="background-image:url('${esc(images[0])}')"></div>
      <aside class="gallery__thumb">
        <div class="gallery__thumbs">
          ${images
            .map(
              (src, i) => `
            <button class="thumb ${i === 0 ? "is-active" : ""}" type="button" data-idx="${i}">
              <span class="thumb__img" aria-hidden="true" style="background-image:url('${esc(src)}')"></span>
              <span class="thumb__title">${esc(item.title)} · ${i + 1}/${images.length}</span>
            </button>
          `,
            )
            .join("")}
        </div>
      </aside>
    `;

    gallery.querySelectorAll("[data-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number((/** @type {HTMLElement} */ (btn)).getAttribute("data-idx") || "0");
        setActive(idx);
      });
    });

    // 键盘左右切换
    window.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") setActive(activeIdx - 1);
      if (e.key === "ArrowRight") setActive(activeIdx + 1);
    });

    // 元信息
    const metaEl = mustGet("meta");
    /** @type {Array<[string, string]>} */
    const metaList = [];
    if (item.meta.date) metaList.push(["🗓️", fmtDate(item.meta.date)]);
    if (item.meta.place) metaList.push(["📍", item.meta.place]);
    if (item.meta.duration) metaList.push(["⏱️", item.meta.duration]);
    if (item.meta.difficulty) metaList.push(["🧩", item.meta.difficulty]);
    if (item.meta.habitat) metaList.push(["🏞️", item.meta.habitat]);
    if (item.meta.mood) metaList.push(["☁️", item.meta.mood]);
    (item.meta.tags || []).forEach((t) => metaList.push(["🏷️", t]));
    metaEl.innerHTML = metaList.map(([k, v]) => `<span class="meta__item">${esc(k)} ${esc(v)}</span>`).join("");

    // 正文
    const contentEl = mustGet("content");
    contentEl.innerHTML = item.content
      .map(
        (sec) => `
        <section>
          <h3>${esc(sec.title)}</h3>
          ${sec.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
        </section>
      `,
      )
      .join("");

    // 评论
    bootComments(item.id);
  }

  /**
   * 评论区：读取/渲染/新增/删除
   * @param {string} itemId
   */
  function bootComments(itemId) {
    const form = /** @type {HTMLFormElement|null} */ (document.getElementById("commentForm"));
    const list = document.getElementById("comments");
    const no = document.getElementById("noComments");
    const author = /** @type {HTMLInputElement|null} */ (document.getElementById("author"));
    const text = /** @type {HTMLTextAreaElement|null} */ (document.getElementById("text"));
    const clearBtn = /** @type {HTMLButtonElement|null} */ (document.getElementById("clearForm"));
    const err = document.getElementById("formError");
    const charCount = document.getElementById("charCount");

    if (!form || !list || !no || !author || !text || !clearBtn || !err || !charCount) return;

    /** @type {Comment[]} */
    let comments = loadComments(itemId).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

    /**
     * 渲染列表
     */
    function render() {
      no.hidden = comments.length !== 0;
      list.innerHTML = comments
        .map((c) => {
          return `
            <article class="comment">
              <div class="comment__head">
                <div>
                  <div class="comment__who">${esc(c.author || "匿名")}</div>
                  <div class="comment__time">${esc(fmtDate(c.createdAt))}</div>
                </div>
                <div class="comment__actions">
                  <button class="link-danger" type="button" data-del="${esc(c.id)}">删除</button>
                </div>
              </div>
              <p class="comment__text">${esc(c.text)}</p>
            </article>
          `;
        })
        .join("");

      list.querySelectorAll("[data-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cid = (/** @type {HTMLElement} */ (btn)).getAttribute("data-del") || "";
          comments = comments.filter((x) => x.id !== cid);
          saveComments(itemId, comments);
          render();
        });
      });
    }

    /**
     * 显示/隐藏错误
     * @param {string} msg
     */
    function showError(msg) {
      err.textContent = msg;
      err.hidden = !msg;
    }

    /**
     * 清空表单
     */
    function clearForm() {
      author.value = "";
      text.value = "";
      charCount.textContent = "0";
      showError("");
      text.focus();
    }

    clearBtn.addEventListener("click", clearForm);
    text.addEventListener("input", () => {
      charCount.textContent = String(text.value.length);
      showError("");
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const who = author.value.trim() || "匿名";
      const body = text.value.trim();
      if (!body) {
        showError("评论内容不能为空。");
        text.focus();
        return;
      }
      if (body.length > 280) {
        showError("评论内容最多 280 字。");
        text.focus();
        return;
      }

      /** @type {Comment} */
      const next = {
        id: cryptoFallbackId(),
        author: who.slice(0, 24),
        text: body,
        createdAt: new Date().toISOString(),
      };
      comments = [next, ...comments];
      saveComments(itemId, comments);
      render();
      clearForm();
    });

    // 初始渲染
    render();
  }

  /**
   * 应用入口
   * @param {{page: PageKind}} opts
   */
  function boot(opts) {
    setYear();
    if (!opts || !opts.page) return;
    if (opts.page === "home") return bootHome();
    if (opts.page === "category") return bootCategory();
    if (opts.page === "item") return bootItem();
  }

  window.App = { boot };
})();

