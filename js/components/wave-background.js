// ═══════════════════════════════════════════════════════════════════════════
//  WAVE BACKGROUND — documentation and playground for the shared effect.
//  CSS in css/components/wave-background.css; runtime in effects/wave-background/.
// ═══════════════════════════════════════════════════════════════════════════
window.COMP_CSS.waveBackground = `.sb-wave-demo {
  width: 100%;
  height: clamp(320px, 52vw, 520px);
  background: var(--surface-1);
  border-radius: var(--radius-12);
}
.sb-wave-demo-content {
  height: 100%;
  padding: var(--pad-vert-32) var(--pad-horiz-24);
  text-align: center;
  color: var(--text-tertiary);
  pointer-events: none;
}
.sb-wave-demo-content p { max-width: 32ch; color: var(--text-secondary); }
.sb-wave-overview {
  width: 100%;
  height: 180px;
  background: var(--surface-1);
  border-radius: var(--radius-12);
  margin-bottom: var(--gap-vert-m);
}`;

(() => {
  function links() {
    const badge = document.querySelector('[data-version]');
    const version = (badge && badge.getAttribute('data-version') || 'v1.16.0').replace(/^v/, '');
    return sbMkFlex({ gap: 's', wrap: true, content:
      sbMkButton({ label: sbT('Download ZIP', 'Скачать ZIP'), size: 'm', variant: 'primary', icon: 'download-2-line', iconSize: 'S',
        href: 'downloads/spacebridge-wave-background-' + version + '.zip', attrs: ' download' }) +
      sbMkButton({ label: sbT('Source', 'Исходники'), size: 'm', href: 'https://github.com/susheme/Spacebridge-DS/tree/main/effects/wave-background', attrs: ' target="_blank" rel="noopener"' }) +
      sbMkButton({ label: 'README', size: 'm', href: 'effects/wave-background/README.md', attrs: ' target="_blank" rel="noopener"' })
    });
  }
  function example(s) {
    return `<!-- Existing DS applications already provide the color tokens. -->
<!-- Standalone pages: load effects/wave-background/tokens.css first. -->
<link rel="stylesheet" href="effects/wave-background/wave-background.css">

<main id="wave-container">
  <div data-wave-ignore><!-- Foreground content, form or navigation --></div>
</main>

<script src="effects/wave-background/wave-background.js"></script>
<script>
  const dispose = sbMountWaveBackground(document.getElementById('wave-container'), {
    motion: ${s.motion},
    interactive: ${s.interactive},
    exclude: '[data-wave-ignore]'
  });
  // Call dispose() before removing the container or changing the route.
</script>`;
  }
  const hostCSS = `/* The application owns the container size and surface. */
#wave-container {
  min-height: 100dvh;
  background: var(--surface-1);
}`;
  sbRegister({
    name: 'wave-background', title: 'Wave Background', noToc: true,
    description: sbT(
      'Decorative SVG waves with an autonomous gold sweep and a local Primary pointer trail. Use behind login and welcome screens.',
      'Декоративные SVG-волны с автоматическим золотым переливом и локальным следом Primary. Используйте на экранах входа и приветствия.'
    ),
    playground: {
      title: 'Wave Background Playground', wide: true,
      state: { theme: 'inherit', motion: true, interactive: true },
      controls(pg) {
        return pg.select('theme', [
          { value: 'inherit', label: 'DS theme' },
          { value: 'light', label: 'Light' },
          { value: 'dark', label: 'Dark' }
        ], { label: 'Preview theme' }) +
          '<div class="pg-toggles">' + pg.toggle('motion', 'Animation') +
          pg.toggle('interactive', 'Pointer response', { requires: 'motion' }) + '</div>';
      },
      render(s) {
        const theme = s.theme === 'light' || s.theme === 'dark' ? ' data-theme="' + s.theme + '"' : '';
        const hint = !s.motion ? sbT('Static preview. Enable Animation to see the waves move.', 'Статичное превью. Включите Animation, чтобы увидеть движение волн.') :
          !s.interactive ? sbT('The gold sweep runs automatically. Enable Pointer response to try the local trail.', 'Золотой перелив движется автоматически. Включите Pointer response, чтобы проверить локальный след.') :
          sbT('Move the pointer across the waves to see the local deformation and fading trail.', 'Проведите курсором по волнам, чтобы увидеть локальный изгиб и затухающий след.');
        return '<div id="sb-wave-preview" class="sb-wave-demo"' + theme + '>' +
          sbMkFlex({ dir: 'col', align: 'center', justify: 'center', gap: 'm', cls: 'sb-wave-demo-content', content:
            '<h2 class="sb-h5">Wave Background</h2><p class="sb-body-m">' + hint + '</p>'
          }) + '</div>';
      },
      onMount(preview, s) {
        return sbMountWaveBackground(preview.querySelector('#sb-wave-preview'), {
          motion: s.motion, interactive: s.interactive, exclude: '[data-wave-ignore]'
        });
      },
      genCode(s) { return { html: example(s), css: hostCSS }; }
    },
    get sections() { return [
      {
        title: sbT('Installation', 'Подключение'),
        desc: sbT(
          'Download JS, CSS, the optional token palette and a standalone example. The archive follows the DS version.',
          'Скачайте JS, CSS, палитру токенов и автономный пример. Версия архива совпадает с версией DS.'
        ),
        preview: links(), html: example({ motion: true, interactive: true }), css: hostCSS
      },
      {
        title: sbT('Usage rules', 'Правила использования'),
        desc: sbT(
          'Keep the effect behind content. Mark forms and navigation with data-wave-ignore to exclude pointer response.',
          'Размещайте фон под контентом. Добавьте data-wave-ignore формам и навигации, чтобы исключить реакцию на курсор.'
        ),
        preview: '<div class="sb-body-m">' + sbT(
          '<ul><li>Animation: 18 strands; gold sweep 10s; bend 32s; drift 36s.</li><li>Pointer: local bend up to 5.5px; Primary trail fades in 800ms.</li><li>Themes: inherited DS tokens, including a scoped data-theme container.</li><li>Accessibility: static rendering with reduced motion; no pointer effects on touch screens.</li><li>Lifecycle: pause when hidden; release animation and listeners with dispose().</li></ul>',
          '<ul><li>Анимация: 18 линий; перелив 10с; изгиб 32с; смещение 36с.</li><li>Курсор: локальный изгиб до 5,5px; след Primary затухает за 800мс.</li><li>Темы: токены DS, включая локальный контейнер data-theme.</li><li>Доступность: статичный фон при reduced motion; без реакции на касание.</li><li>Жизненный цикл: пауза при скрытии; очистка анимации и обработчиков через dispose().</li></ul>'
        ) + '</div>',
        html: '<!-- Static variant; motion:false also disables pointer effects. -->\n<script>\n  const dispose = sbMountWaveBackground(container, { motion: false });\n</script>',
        css: '/* Colors: --text-secondary, --primary, --gold-light, --gold-deep. */'
      }
    ]; }
  });
})();
