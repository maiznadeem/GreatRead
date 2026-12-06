# Great Read — public site

React 19 + Vite, styled entirely with MUI. `npm run dev` serves it on port 5173 and proxies the API
(`/get`, `/purchase`) to production; `npm run lint` and `npm run build` are what CI runs.

## Structure

```
src/
  main.jsx            entry point
  app/App.jsx         providers (theme, contexts) and routes
  theme/theme.js      the design system: palette, type scale, breakpoints, component styles
  config.js           build-time settings (API and site URLs, reCAPTCHA key)
  api/                the API client (one function per endpoint) and reCAPTCHA
  hooks/              generic hooks with no feature knowledge (session state, cached requests)
  components/         shared building blocks used by more than one feature
  layout/             the page frame: Layout, Header, Footer
  features/           one folder per feature; a feature owns its components, hooks, context and constants
    catalogue/        the searchable, paginated book list and the book card (home and notes pages)
    home/             the home page hero and top picks
    reading-list/     the reading goal wizard, the shelf and its PDF
    notes/            buying notes: plans, preview, categories, checkout
  pages/              one component per route; they compose features and hold no styling of their own
  assets/             images
```

A component used by one feature lives in that feature. Move it to `components/` when a second
feature needs it.

## Styling rules

- **MUI only.** Lay out with `Box`, `Stack` and `Grid`, write text with `Typography`, and style with
  the `sx` prop or `styled()`. No CSS files and no utility classes.
- **Theme values only.** Colours come from the palette (`color="primary"`, `bgcolor: "surface.main"`,
  `color: "text.secondary"`), spacing from the 8px scale (`p: 2`), breakpoints from the theme
  (`{ xs: …, md: … }`). Never write a hex value or a pixel font size in a component; add it to
  `theme/theme.js` instead.
- **Text uses the type scale.** `h1` page hero, `h2` section title, `h3` card title, `h4` question or
  panel heading, `subtitle1` emphasised lead copy, `subtitle2` small bold text, `body1`/`body2`
  copy, `caption` fine print.
- **One component per job, styled in the theme**, not per use:
  - Buttons: MUI `Button` (`contained` for the main action, `outlined` secondary, `text` tertiary;
    `color="accent"` for checkout and retry, `color="surface"` on surface panels). Icon-only
    actions: `IconButton` with an `aria-label`.
  - Panels: `Paper variant="surface"` (warm panel) or `Paper variant="dashed"` (book cards, shelf).
  - Loading: MUI `Skeleton` shaped like the content, plus `components/LoadingStatus` for screen
    readers. No spinners for page content.
  - Pagination: `features/catalogue/BookBrowser` (MUI `Pagination`); don't paginate anywhere else.
  - Book covers: `components/CoverImage`. Store links: `components/StoreLinks`. Pick-one options:
    `components/ChoiceGroup`. Confirmations: `components/ConfirmDialog`. Categories:
    `features/catalogue/CategoryChips`.
- Hoist `sx` objects that don't depend on props to module constants.

## Data

- Call the API only through `api/client.js`.
- Categories and top picks: `useCategories()` / `useTopPicks()` from `features/catalogue/useCatalog`
  (fetched once per visit, shared).
- Paginated books: `useBookSearch()` with `BookBrowser`.
