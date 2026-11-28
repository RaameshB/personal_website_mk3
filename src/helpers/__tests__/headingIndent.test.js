import { describe, expect, it } from "vitest";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const { applyHeadingIndent } = require("../headingIndent");

describe("applyHeadingIndent", () => {
	it("indents headings and content using treatHighestPresentHeadingAsH1", () => {
		const html = `
      <main class="content">
        <header><h1>Page Title</h1></header>
        <h2>Top Section</h2>
        <p>Intro</p>
        <h3>Sub Section</h3>
        <ul><li>Item</li></ul>
        <h4>Deep</h4>
        <p>Deep text</p>
      </main>`;
		const out = applyHeadingIndent(html);
		expect(out).toContain("<h2>Top Section</h2>");
		expect(out).toContain("<p>Intro</p>");
		expect(out).toContain("<h3>Sub Section</h3>");
		expect(out).toContain('<ul style="margin-left:calc(30px * var(--h-indent-scale,1))"><li>Item</li></ul>');
		expect(out).toContain('<h4 style="margin-left:calc(30px * var(--h-indent-scale,1))">Deep</h4>');
		expect(out).toContain('<p style="margin-left:calc(50px * var(--h-indent-scale,1))">Deep text</p>');
	});

	it("skips indentation when no-heading-indent is present", () => {
		const html = `<main class="content no-heading-indent"><h1>A</h1><h2>B</h2><p>C</p></main>`;
		expect(applyHeadingIndent(html)).toBe(html);
	});
});
