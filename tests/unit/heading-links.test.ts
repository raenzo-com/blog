import { describe, expect, it } from "vitest";
import { buildHeadingUrl } from "../../src/lib/heading-links";

describe("heading-links helpers", () => {
  it("builds a canonical URL with encoded CJK heading hash", () => {
    const url = buildHeadingUrl("为什么采用静态优先的架构", {
      origin: "https://www.raenzo.com",
      pathname: "/posts/hello-raen-0l/",
    });
    expect(url).toBe(
      "https://www.raenzo.com/posts/hello-raen-0l/#%E4%B8%BA%E4%BB%80%E4%B9%88%E9%87%87%E7%94%A8%E9%9D%99%E6%80%81%E4%BC%98%E5%85%88%E7%9A%84%E6%9E%B6%E6%9E%84",
    );
  });

  it("keeps ASCII slugs unescaped and drops query parameters", () => {
    const url = buildHeadingUrl("how-to-build-a-system", {
      origin: "https://www.raenzo.com",
      pathname: "/posts/hello-raen-0l/",
    });
    expect(url).toBe(
      "https://www.raenzo.com/posts/hello-raen-0l/#how-to-build-a-system",
    );
  });

  it("handles mixed CJK and ASCII slugs without double-encoding", () => {
    const url = buildHeadingUrl("构建期-mermaid-图表与按需缩放", {
      origin: "https://www.raenzo.com",
      pathname: "/posts/hello-raen-0l/",
    });
    expect(url).toBe(
      "https://www.raenzo.com/posts/hello-raen-0l/#%E6%9E%84%E5%BB%BA%E6%9C%9F-mermaid-%E5%9B%BE%E8%A1%A8%E4%B8%8E%E6%8C%89%E9%9C%80%E7%BC%A9%E6%94%BE",
    );
  });
});
