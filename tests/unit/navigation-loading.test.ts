import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createNavigationLoadingState,
  resolveNavigableInternalUrl,
  type LocationLike,
  type NavLinkLike,
} from "../../src/lib/navigation-loading";

const BASE_LOCATION: LocationLike = {
  href: "https://www.raenzo.com/posts/hello-raen-0l/",
  origin: "https://www.raenzo.com",
  pathname: "/posts/hello-raen-0l/",
  search: "",
};

function makeLink(attrs: Record<string, string | true>): NavLinkLike {
  return {
    getAttribute(name: string) {
      const value = attrs[name];
      if (value === undefined) return null;
      return value === true ? "" : value;
    },
    hasAttribute(name: string) {
      return Object.prototype.hasOwnProperty.call(attrs, name);
    },
    target: typeof attrs.target === "string" ? attrs.target : "",
  };
}

describe("resolveNavigableInternalUrl", () => {
  it("resolves internal relative and same-origin links", () => {
    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "/archives/" }),
        BASE_LOCATION,
      ),
    ).toBe("https://www.raenzo.com/archives/");

    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "https://www.raenzo.com/tags/?from=post" }),
        BASE_LOCATION,
      ),
    ).toBe("https://www.raenzo.com/tags/?from=post");

    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "/about/", target: "_self" }),
        BASE_LOCATION,
      ),
    ).toBe("https://www.raenzo.com/about/");
  });

  it("allows cross-page hash navigation but ignores same-page links and hashes", () => {
    expect(
      resolveNavigableInternalUrl(makeLink({ href: "#intro" }), BASE_LOCATION),
    ).toBeNull();

    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "/posts/hello-raen-0l/" }),
        BASE_LOCATION,
      ),
    ).toBeNull();

    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "/posts/hello-raen-0l/#intro" }),
        BASE_LOCATION,
      ),
    ).toBeNull();

    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "/about/#contact" }),
        BASE_LOCATION,
      ),
    ).toBe("https://www.raenzo.com/about/#contact");
  });

  it("ignores external links, non-http schemes, downloads, non-self targets, and opt-outs", () => {
    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "https://blog.ixiaocai.net/" }),
        BASE_LOCATION,
      ),
    ).toBeNull();

    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "mailto:test@example.com" }),
        BASE_LOCATION,
      ),
    ).toBeNull();

    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "javascript:void(0)" }),
        BASE_LOCATION,
      ),
    ).toBeNull();

    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "/archives/", target: "_blank" }),
        BASE_LOCATION,
      ),
    ).toBeNull();

    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "/archives/", download: true }),
        BASE_LOCATION,
      ),
    ).toBeNull();

    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "/archives/", "data-no-wait-cursor": true }),
        BASE_LOCATION,
      ),
    ).toBeNull();

    expect(
      resolveNavigableInternalUrl(
        makeLink({ href: "/rss.xml" }),
        BASE_LOCATION,
      ),
    ).toBeNull();
  });
});

describe("createNavigationLoadingState", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("deduplicates clicks to the same pending URL while allowing switching to another URL", () => {
    vi.useFakeTimers();
    const toggles: boolean[] = [];
    const state = createNavigationLoadingState(
      (active) => toggles.push(active),
      { timeoutMs: 5000 },
    );

    expect(state.start("https://www.raenzo.com/archives/")).toBe(true);
    expect(state.getPendingHref()).toBe("https://www.raenzo.com/archives/");
    expect(toggles).toEqual([true]);

    // Duplicate click on the same URL within debounce window is blocked
    expect(state.start("https://www.raenzo.com/archives/")).toBe(false);
    expect(toggles).toEqual([true]);

    // After the brief duplicate-click debounce expires, retrying the same URL is allowed
    vi.advanceTimersByTime(450);
    expect(state.start("https://www.raenzo.com/archives/")).toBe(true);

    // Clicking a different URL is allowed and resets timeout
    vi.advanceTimersByTime(4000);
    expect(state.start("https://www.raenzo.com/tags/")).toBe(true);
    expect(state.getPendingHref()).toBe("https://www.raenzo.com/tags/");

    vi.advanceTimersByTime(4000);
    expect(state.getPendingHref()).toBe("https://www.raenzo.com/tags/");

    vi.advanceTimersByTime(1000);
    expect(state.getPendingHref()).toBeNull();
    expect(toggles.at(-1)).toBe(false);
  });

  it("clears pending state immediately and re-enables navigation to the same URL", () => {
    vi.useFakeTimers();
    const toggles: boolean[] = [];
    const state = createNavigationLoadingState(
      (active) => toggles.push(active),
      { timeoutMs: 5000 },
    );

    expect(state.start("https://www.raenzo.com/archives/")).toBe(true);
    state.clear();
    expect(state.getPendingHref()).toBeNull();
    expect(toggles).toEqual([true, false]);

    expect(state.start("https://www.raenzo.com/archives/")).toBe(true);
  });
});
