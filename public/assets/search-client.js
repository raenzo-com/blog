let pagefindPromise = null;

export function loadPagefind() {
  if (!pagefindPromise) {
    pagefindPromise = (async () => {
      try {
        const mod = await import("/pagefind/pagefind.js");
        if (mod.init) await mod.init();
        return mod;
      } catch (err) {
        pagefindPromise = null;
        throw err;
      }
    })();
  }
  return pagefindPromise;
}

const DEV_NOTICE = "当前为开发模式且尚未生成搜索索引，请先执行构建后再试。";
const PROD_ERROR_NOTICE = "搜索索引加载失败，请检查网络连接后重试。";

/**
 * Shared accessible Pagefind combobox controller used by both the header search
 * modal (lazy-loaded on first open) and the standalone /search/ page.
 */
export function attachPagefindSearch({
  input,
  resultsEl,
  noticeEl,
  statusEl,
  optionIdPrefix = "pagefind-opt",
  maxResults = 10,
  variant = "modal",
  isDev = false,
  onEscape,
  onQueryChange,
  onResultCount,
}) {
  if (!input || !resultsEl) return null;
  if (input.__raen0lSearchController) return input.__raen0lSearchController;

  const resolvedNoticeEl =
    noticeEl ||
    (resultsEl.parentElement &&
      resultsEl.parentElement.querySelector("[data-search-notice]")) ||
    null;

  let activeIndex = -1;
  let debounceTimer = null;
  let querySeq = 0;
  let lastRenderedQuery = "";

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function notifyQueryChange(raw) {
    if (typeof onQueryChange === "function") {
      onQueryChange((raw || "").trim());
    }
  }

  function notifyResultCount(count, query) {
    if (typeof onResultCount === "function") {
      onResultCount(count, query);
    }
  }

  const isCombobox = variant === "modal";

  function getResultLinks() {
    return isCombobox
      ? Array.from(resultsEl.querySelectorAll('[role="option"]'))
      : Array.from(resultsEl.querySelectorAll("a.search-result-item"));
  }

  function updateActiveOption(nextIndex, { scroll = true } = {}) {
    if (!isCombobox) return;
    const options = getResultLinks();
    if (options.length === 0) {
      activeIndex = -1;
      input.removeAttribute("aria-activedescendant");
      return;
    }
    if (nextIndex < 0) nextIndex = options.length - 1;
    if (nextIndex >= options.length) nextIndex = 0;
    activeIndex = nextIndex;
    options.forEach((opt, idx) => {
      const selected = idx === activeIndex;
      opt.setAttribute("aria-selected", selected ? "true" : "false");
      if (selected) {
        input.setAttribute("aria-activedescendant", opt.id);
        if (scroll) {
          opt.scrollIntoView({ block: "nearest" });
        }
      }
    });
  }

  function createActionButton(label, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className =
      "zed-border-strong bg-background text-foreground hover:border-primary/50 hover:text-primary inline-flex min-h-11 sm:min-h-9 cursor-pointer items-center rounded-[4px] border px-3 text-xs font-medium transition-colors";
    btn.textContent = label;
    btn.addEventListener("click", onClick);
    return btn;
  }

  function createActionLink(label, href) {
    const a = document.createElement("a");
    a.href = href;
    a.className =
      "zed-border-strong bg-background text-body hover:border-primary/50 hover:text-primary inline-flex min-h-11 sm:min-h-9 items-center rounded-[4px] border px-3 text-xs transition-colors no-underline";
    a.textContent = label;
    return a;
  }

  function clearNotice() {
    if (resolvedNoticeEl) {
      resolvedNoticeEl.textContent = "";
      resolvedNoticeEl.hidden = true;
    }
    resultsEl.hidden = false;
  }

  function renderNotice(message, actions = []) {
    resultsEl.textContent = "";
    resultsEl.hidden = true;
    if (isCombobox) {
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    }
    activeIndex = -1;
    const targetEl = resolvedNoticeEl || resultsEl;
    if (!resolvedNoticeEl) resultsEl.hidden = false;
    targetEl.textContent = "";
    targetEl.hidden = false;
    const box = document.createElement("div");
    box.className =
      variant === "inline"
        ? "zed-card flex flex-col items-center gap-3 p-6 text-center text-sm text-muted-foreground"
        : "flex flex-col items-center gap-3 px-3 py-6 text-center text-sm text-muted-foreground";
    const text = document.createElement("p");
    text.textContent = message;
    box.appendChild(text);
    if (actions.length > 0) {
      const row = document.createElement("div");
      row.className = "flex flex-wrap items-center justify-center gap-2";
      actions.forEach((el) => row.appendChild(el));
      box.appendChild(row);
    }
    targetEl.appendChild(box);
  }

  function clearSearch() {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    input.value = "";
    notifyQueryChange("");
    runQuery("");
    input.focus();
  }

  function renderIndexLoadError(retryQuery) {
    setStatus("搜索索引暂不可用");
    const notice = isDev ? DEV_NOTICE : PROD_ERROR_NOTICE;
    const retryBtn = createActionButton("重试加载", () => {
      pagefindPromise = null;
      if (retryQuery) {
        runQuery(retryQuery);
      } else {
        warmIndex();
      }
    });
    renderNotice(notice, [
      retryBtn,
      createActionLink("浏览标签", "/tags/"),
      createActionLink("查看归档", "/archives/"),
    ]);
  }

  function renderItems(items, query, totalCount = items.length) {
    resultsEl.textContent = "";
    activeIndex = -1;
    lastRenderedQuery = query;
    input.removeAttribute("aria-activedescendant");

    if (items.length === 0) {
      setStatus("0 条结果");
      notifyResultCount(0, query);
      renderNotice(`没有找到与「${query}」匹配的文章。`, [
        createActionButton("清空搜索", clearSearch),
        createActionLink("查看归档", "/archives/"),
      ]);
      return;
    }

    clearNotice();
    notifyResultCount(totalCount, query);
    setStatus(
      totalCount > items.length
        ? `找到 ${totalCount} 篇文章（显示前 ${items.length} 篇）`
        : `找到 ${items.length} 篇文章`,
    );
    if (isCombobox) {
      input.setAttribute("aria-expanded", "true");
    }

    items.forEach((item, idx) => {
      const link = document.createElement("a");
      link.href = item.url;
      link.id = `${optionIdPrefix}-${idx}`;
      if (isCombobox) {
        link.setAttribute("role", "option");
        link.setAttribute("aria-selected", "false");
        link.tabIndex = -1;
      }
      link.className =
        variant === "inline"
          ? "search-result-item zed-card"
          : "search-result-item";

      const titleEl = document.createElement(
        variant === "inline" ? "h2" : "div",
      );
      titleEl.className =
        variant === "inline"
          ? "font-serif text-base font-semibold text-foreground"
          : "font-serif text-[0.9375rem] font-semibold text-foreground";
      titleEl.textContent =
        (item.meta && item.meta.title) || item.url || "无标题";

      const excerptEl = document.createElement("p");
      excerptEl.className =
        variant === "inline"
          ? "search-result-excerpt mt-1.5 text-sm leading-relaxed text-body"
          : "search-result-excerpt mt-1 text-xs leading-relaxed text-body line-clamp-2";
      if (item.excerpt) {
        excerptEl.innerHTML = item.excerpt;
      } else if (item.meta && item.meta.description) {
        excerptEl.textContent = item.meta.description;
      }

      const metaRow = document.createElement("div");
      metaRow.className =
        variant === "inline"
          ? "mt-2 flex flex-wrap items-center gap-1.5 font-mono text-xs text-muted-foreground"
          : "mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-muted-foreground";
      if (item.meta && item.meta.date) {
        const dateSpan = document.createElement("span");
        dateSpan.textContent = item.meta.date;
        metaRow.appendChild(dateSpan);
      }
      if (item.meta && item.meta.tags) {
        item.meta.tags
          .split("||")
          .map((t) => t.trim())
          .filter(Boolean)
          .forEach((tag) => {
            const chip = document.createElement("span");
            chip.className = "zed-badge zed-badge-neutral";
            chip.textContent = tag;
            metaRow.appendChild(chip);
          });
      }

      link.append(titleEl, excerptEl);
      if (metaRow.childNodes.length > 0) link.append(metaRow);
      if (isCombobox) {
        link.addEventListener("pointerenter", () => {
          updateActiveOption(idx, { scroll: false });
        });
        resultsEl.appendChild(link);
      } else {
        const li = document.createElement("li");
        li.appendChild(link);
        resultsEl.appendChild(li);
      }
    });

    if (isCombobox) {
      updateActiveOption(0, { scroll: false });
    }
  }

  async function runQuery(rawQuery) {
    const query = (rawQuery || "").trim();
    const seq = ++querySeq;

    if (!query) {
      lastRenderedQuery = "";
      notifyResultCount(-1, "");
      setStatus("输入关键词开始搜索");
      if (variant === "inline") {
        clearNotice();
        resultsEl.textContent = "";
        activeIndex = -1;
      } else {
        renderNotice("输入关键词以搜索已发布的文章。");
      }
      return;
    }

    setStatus("搜索中…");
    let pf;
    try {
      pf = await loadPagefind();
    } catch {
      if (seq !== querySeq) return;
      renderIndexLoadError(query);
      return;
    }

    if (seq !== querySeq) return;
    try {
      const search = await pf.search(query);
      if (seq !== querySeq) return;
      const top = search.results.slice(0, maxResults);
      const loaded = await Promise.all(top.map((r) => r.data()));
      if (seq !== querySeq) return;
      renderItems(loaded, query, search.results.length);
    } catch {
      if (seq !== querySeq) return;
      setStatus("搜索出错");
      renderNotice("搜索时出现错误，请稍后重试。", [
        createActionButton("重试搜索", () => runQuery(query)),
      ]);
    }
  }

  function warmIndex() {
    const current = input.value.trim();
    if (current) {
      if (
        current === lastRenderedQuery &&
        (resultsEl.children.length > 0 ||
          (resolvedNoticeEl && !resolvedNoticeEl.hidden))
      ) {
        return;
      }
      runQuery(input.value);
      return;
    }
    setStatus(variant === "inline" ? "正在加载搜索索引…" : "正在准备搜索索引…");
    if (variant === "modal") {
      renderNotice("输入关键词以搜索已发布的文章。");
    }
    loadPagefind()
      .then(() => {
        if (!input.value.trim()) {
          setStatus("输入关键词开始搜索");
        }
      })
      .catch(() => {
        renderIndexLoadError("");
      });
  }

  async function handleEnter() {
    const currentQuery = input.value.trim();
    if (!currentQuery) return;
    if (debounceTimer !== null || currentQuery !== lastRenderedQuery) {
      if (debounceTimer !== null) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      await runQuery(input.value);
    }
    if (input.value.trim() !== lastRenderedQuery) return;
    const options = getResultLinks();
    const chosen =
      isCombobox && activeIndex >= 0
        ? options[activeIndex]
        : options[0] || null;
    if (chosen && chosen.href) {
      if (
        typeof window.__raen0lStartNavLoading === "function" &&
        !window.__raen0lStartNavLoading(chosen.href)
      ) {
        return;
      }
      window.location.href = chosen.href;
    }
  }

  input.addEventListener("input", () => {
    notifyQueryChange(input.value);
    activeIndex = -1;
    input.removeAttribute("aria-activedescendant");
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      runQuery(input.value);
    }, 150);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && typeof onEscape === "function") {
      e.preventDefault();
      onEscape();
    } else if (e.key === "ArrowDown") {
      if (isCombobox) {
        e.preventDefault();
        updateActiveOption(activeIndex + 1);
      } else {
        const firstLink = getResultLinks()[0];
        if (firstLink) {
          e.preventDefault();
          firstLink.focus();
        }
      }
    } else if (e.key === "ArrowUp") {
      if (isCombobox) {
        e.preventDefault();
        updateActiveOption(activeIndex - 1);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      void handleEnter();
    }
  });

  const controller = { runQuery, warmIndex, clearSearch };
  input.__raen0lSearchController = controller;
  return controller;
}
