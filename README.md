# Edison Pebojot — Professional Portfolio

Source code for Edison Pebojot's professional portfolio highlighting L3 Data Support Operations, Cloud Data Engineering (GCP, BigQuery, Apache Airflow), pipeline automation, and data governance.

**Live site:** [mrpeppapig.github.io/www.pebojot.com](https://mrpeppapig.github.io/www.pebojot.com/)

## Architecture

Built with zero runtime dependencies and modern web platform standards:

- **Semantic HTML5**: Landmarks, strict heading hierarchy, skip navigation, native Popover API navigation, and native `<dialog>` project architecture overlays.
- **Modern CSS**: `@layer` cascade architecture, `light-dark()` color tokens with `prefers-color-scheme` fallbacks, `:has()` theme-override propagation, `@container` queries, logical properties, `clamp()` fluid typography, and progressive scroll-driven reveal animations (`animation-timeline: view()`) respecting `prefers-reduced-motion`.
- **Vanilla ES Modules**: `ResizeObserver`-driven responsive navbar, accessible two-state system/override theme switcher, `IntersectionObserver` scroll-spy and animation fallback, and conditional `@oddbird/popover-polyfill` loading.
- **Automated Deployment**: Static artifact deployment via GitHub Actions (`actions/deploy-pages@v4`).

## Local Preview

Serve the repository root with any static HTTP server:

```bash
python3 -m http.server 8080
```

## License

Licensed under the [GPL-3.0 License](./LICENSE).
