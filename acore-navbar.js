/*
 * AzerothCore navigation bar: one file, for every AzerothCore tool page.
 * https://github.com/azerothcore/acore-navbar
 *
 *   <script src="acore-navbar.js"></script>
 *   <acore-navbar github="https://github.com/azerothcore/flag-checker"></acore-navbar>
 *
 * That shows the logo on the left and a GitHub button on the right. The README lists the attributes
 * (github, logo, name, home, target), how to add links and how to change the colours.
 */
(function () {
    "use strict";

    if (!("customElements" in window) || customElements.get("acore-navbar")) {
        return;
    }

    const HOME = "https://www.azerothcore.org/";

    // Links shown on every page that uses the bar and has none of its own. None by default: to add some,
    // take the comment marks away or write your own lines.
    const DEFAULT_LINKS = [
        // ["Wiki", "https://www.azerothcore.org/wiki/"],
        // ["Flag Checker", "https://www.azerothcore.org/flag-checker/"],
        // ["Keira3", "https://www.azerothcore.org/Keira3/"],
    ];

    const STYLE = `
        :host {
            display: block;
            background: var(--acore-navbar-background, #282828);
            border-bottom: 1px solid var(--acore-navbar-line, #575757);
            color: var(--acore-navbar-text, #f5f5f5);
            font: 16px/1.2 var(--acore-navbar-font, Arial, "Helvetica Neue", Helvetica, sans-serif);
        }
        .inside {
            box-sizing: border-box;
            max-width: var(--acore-navbar-width, 1140px);
            margin: 0 auto;
            padding: 10px 20px;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 10px 22px;
        }
        a {
            color: inherit;
            text-decoration: none;
        }
        a:focus-visible, ::slotted(a:focus-visible) {
            outline: 2px solid var(--acore-navbar-red, #d60202);
            outline-offset: 3px;
        }
        .brand {
            display: flex;
            align-items: center;
            gap: 12px;
            font-weight: 700;
            font-size: 20px;
        }
        .brand svg {
            width: 46px;
            height: auto;
            flex: none;
        }
        nav {
            margin-left: auto;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px 20px;
        }
        nav a {
            padding: 4px 0;
            border-bottom: 2px solid transparent;
        }
        /* Links of the page itself: the page's own "a" rules would win over these without !important */
        ::slotted(a) {
            color: inherit !important;
            text-decoration: none !important;
            padding: 4px 0 !important;
            border-bottom: 2px solid transparent;
        }
        nav a:hover, nav a[aria-current] {
            border-bottom-color: var(--acore-navbar-red, #d60202);
        }
        ::slotted(a:hover), ::slotted(a[aria-current]) {
            border-bottom-color: var(--acore-navbar-red, #d60202) !important;
        }
        nav a.github {
            border: 1px solid var(--acore-navbar-line, #575757);
            border-radius: 6px;
            padding: 5px 12px;
            background: rgba(255, 255, 255, 0.08);
            font-weight: 700;
        }
        nav a.github:hover {
            border-color: var(--acore-navbar-red, #d60202);
        }
    `;

    const LOGO = `
        <svg viewBox="0 0 868 574" role="img" aria-label="AzerothCore">
            <polygon fill="#ff0000" points="429,0 868,460 776,557 431,195 92,565 0,468"/>
            <polygon fill="#585050" points="433,287 569,430 437,574 300,432"/>
        </svg>
    `;

    class AcoreNavbar extends HTMLElement {
        static get observedAttributes() {
            return ["github", "logo", "name", "home", "target"];
        }

        connectedCallback() {
            this.draw();
        }

        attributeChangedCallback() {
            if (this.shadowRoot) {
                this.draw();
            }
        }

        get opensNewTab() {
            return this.getAttribute("target") === "_blank";
        }

        inNewTab(link) {
            link.target = "_blank";
            link.rel = "noopener";
        }

        link(label, address, className) {
            const link = document.createElement("a");
            link.textContent = label;
            link.href = address;
            if (className) {
                link.className = className;
            }
            if (this.opensNewTab) {
                this.inNewTab(link);
            }
            return link;
        }

        draw() {
            const root = this.shadowRoot || this.attachShadow({ mode: "open" });
            root.textContent = "";

            const style = document.createElement("style");
            style.textContent = STYLE;

            const inside = document.createElement("div");
            inside.className = "inside";

            const showLogo = (this.getAttribute("logo") || "").trim().toLowerCase() !== "off";
            const nameText = (this.getAttribute("name") || "").trim();
            const brand = this.link("", this.getAttribute("home") || HOME, "brand");
            if (showLogo) {
                brand.innerHTML = LOGO;
            }
            if (nameText) {
                const name = document.createElement("span");
                name.textContent = nameText;
                brand.append(name);
            }

            const nav = document.createElement("nav");
            nav.setAttribute("aria-label", "AzerothCore");

            // Links put inside the element take the place of the default ones
            const slot = document.createElement("slot");
            for (const [label, address] of DEFAULT_LINKS) {
                slot.append(this.link(label, address));
            }
            nav.append(slot);

            const github = this.getAttribute("github");
            if (github) {
                nav.append(this.link("GitHub", github, "github"));
            }

            if (showLogo || nameText) {
                inside.append(brand);
            }
            inside.append(nav);
            root.append(style, inside);

            // The links the page put inside follow the target attribute too, unless they set their own.
            // They can arrive after the bar is drawn, while the page is still being read: the slot tells.
            const followTarget = () => {
                if (this.opensNewTab) {
                    this.querySelectorAll(":scope > a:not([target])").forEach(link => this.inNewTab(link));
                }
            };
            slot.addEventListener("slotchange", followTarget);
            followTarget();
        }
    }

    customElements.define("acore-navbar", AcoreNavbar);
})();
