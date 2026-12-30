<script lang="ts">
import { getRelativeLocaleUrl } from "astro:i18n";
import Close from "@components/Icons/Close.svelte";
import GitHub from "@components/Icons/GitHub.svelte";
import Languages from "@components/Icons/Languages.svelte";
import Logo from "@components/Icons/Logo.svelte";
import Menu from "@components/Icons/Menu.svelte";
import { languages } from "@i18n/ui";
import {
	chooseLocale,
	getLangFromUrl,
	pathWithoutLocale,
	useTranslations,
} from "@i18n/utils";
import { onMount } from "svelte";

interface HeaderProps {
	title?: string;
	currentUrl: URL;
	links: { href: string; label: string }[];
}

let { title = "HLA", currentUrl, links }: HeaderProps = $props();
let lang = $derived(getLangFromUrl(currentUrl));
let t = $derived(useTranslations(lang));
let menuOpen = $state(false);
let isMobileLayout = $state(false);
let mobileMenuToggleBtn = $state<HTMLElement>();
const toggleMenu = () => {
	menuOpen = !menuOpen;
};
const changeLocale = (locale: typeof lang) => {
	chooseLocale(locale);
};

onMount(() => {
	const updateMobileLayout = () => {
		isMobileLayout = mobileMenuToggleBtn?.checkVisibility() ?? false;
		if (!isMobileLayout) menuOpen = false;
	};

	updateMobileLayout();
	window.addEventListener("resize", updateMobileLayout);

	return () => {
		window.removeEventListener("resize", updateMobileLayout);
	};
});
</script>

<svelte:window
  onkeydown={(e) => {
    if (menuOpen && isMobileLayout && e.key === "Escape") menuOpen = false;
  }}
/>

<header class="header row text-sm">
  <a
    tabindex="-1"
    aria-label={t("nav.home")}
    class="brand row link-unstyled font-wide text-xl font-bold"
    href={getRelativeLocaleUrl(lang, "/")}
    translate="no"
  >
    <Logo label={t("nav.home")}></Logo>
    <span class="typemark">{title}</span>
  </a>
  <section class="header-right-group row">
    <nav
      id="nav-menu"
      class="nav row"
      class:nav-open={menuOpen}
      data-nav-mobile-open={menuOpen && isMobileLayout}
    >
      {#each links as link}
        <a class="nav-item" href={getRelativeLocaleUrl(lang, link.href)}>
          {link.label}
        </a>
      {/each}
      <a
        translate="no"
        href={getRelativeLocaleUrl(lang, "/layer-collections")}
        class="button try-btn"
        data-button-type="ghost"
      >
        {t("nav.layerCollections")}
      </a>
      <a
        href="https://github.com/svgmap"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("nav.github.message")}
        title={t("nav.github.message")}
        class="icon-wrapper"
      >
        <GitHub></GitHub>
      </a>
        <a
          translate="no"
          href={getRelativeLocaleUrl(lang, "/layer-collections")}
          class="button mobile-try-btn"
          data-button-type="ghost"
          data-button-size="huge"
          data-button-width="full"
        >
          {t("nav.layerCollections")}
        </a>
    </nav>
    <button
      aria-label={t("nav.lang-btn.label")}
      name={t("nav.lang-btn.label")}
      class="lang-button icon-wrapper"
      popovertarget="lang-popover"
    >
      <Languages />
    </button>
    <button
      aria-label={menuOpen
        ? t("nav.mobile-toggle.label.close")
        : t("nav.mobile-toggle.label.open")}
      aria-controls="nav-menu"
      aria-expanded={menuOpen}
      class="icon-wrapper mobile-menu-toggle"
      onclick={toggleMenu}
      bind:this={mobileMenuToggleBtn}
    >
      {#if !menuOpen}
        <Menu></Menu>
      {:else}
        <Close></Close>
      {/if}
    </button>
  </section>

  <section id="lang-popover" class="float-menu" popover="auto">
    <span class="label">{t("nav.lang-menu.label")}</span>
    <ul role="list" class="options-wrapper">
      {#each Object.entries(languages) as [code, label]}
        <li>
          <a
            onclick={changeLocale}
            href={getRelativeLocaleUrl(code, pathWithoutLocale(currentUrl))}
          >
            {label}
          </a>
        </li>
      {/each}
    </ul>
  </section>
</header>

<style>
  .header {
    anchor-name: --site-header;
    position: sticky;
    inset-block-start: 0;
    z-index: 2;
    block-size: var(--header-height);
    --gap: 0;
    --row-justify: space-between;
    padding: var(--space-sm) var(--space-md);
    color: var(--text-main);
    background: var(--bg-primary);
    border-block-end: var(--border-base) solid var(--border-primary);
    transition: color var(--timing-normal) ease-out;

    .brand {
      transition: color var(--timing-fast);
      gap: var(--space-xxs);

      &:hover {
        color: var(--accent);
      }

      .typemark {
        @media (max-width: 98ch) {
          display: none;
        }
      }
    }

    .header-right-group {
      --gap: var(--space-sm);

      .nav {
        --gap: var(--space-sm);

        .nav-item {
          color: var(--text-secondary);
          text-decoration-color: transparent;
          text-underline-offset: var(--space-sm);
          transition:
            color var(--timing-fast),
            text-decoration-color var(--timing-fast),
            text-underline-offset var(--timing-fast);

          &:hover {
            color: var(--text-primary);
            text-decoration: underline solid var(--accent) var(--border-base);
            text-underline-offset: var(--space-xxs);
          }
        }

        @media (max-width: 98ch) {
          position: fixed;
          position-anchor: --site-header;
          z-index: 1;
          inset-block-start: anchor(bottom);
          inset-inline: 0;
          inset-block-end: 0;
          display: none;
          flex-direction: column;
          align-items: start;
          gap: var(--space-lg);
          padding: var(--space-lg) var(--space-md);
          background: var(--overlay-secondary);
          border-inline-start: var(--border-base) solid var(--border-secondary);
          backdrop-filter: blur(var(--overlay-blur));
          opacity: 0;
          transition:
            opacity var(--timing-fast),
            display var(--timing-fast) allow-discrete,
            transform var(--timing-fast);

          &.nav-open {
            display: flex;
            opacity: 1;
            transform: translateX(0);

            @starting-style {
              opacity: 0;
              transform: translateX(50%);
            }
          }

          .nav-item {
            font-size: var(--font-xl);
          }

          .try-btn {
            display: none;
          }
        }
      }

      .lang-button {
        anchor-name: --lang-button;
      }

      .mobile-try-btn {
        margin-top: auto;
        display: none;
        @media (max-width: 98ch) {
          display: block;
        }
      }

      .mobile-menu-toggle {
        display: none;

        @media (max-width: 98ch) {
          display: block;
        }
      }
    }

    #lang-popover {
      position-anchor: --lang-button;
      top: calc(anchor(--lang-button bottom) + var(--space-md));
      left: max(anchor(--lang-button left), calc(100% - var(--space-sm)));
      translate: -100% 0;
      display: none;
      opacity: 0;
      transition-property: opacity, display, overlay, transform;
      transition-duration: var(--timing-fast);
      transition-behavior: allow-discrete;

      &:popover-open {
        display: block;
        opacity: 1;
        transform: translateY(0);

        @starting-style {
          opacity: 0;
          transform: translateY(10%);
        }
      }
    }
  }
</style>
