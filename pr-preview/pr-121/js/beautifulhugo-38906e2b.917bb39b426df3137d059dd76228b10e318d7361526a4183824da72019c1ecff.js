// Dean Attali / Beautiful Jekyll 2016

var main = {

  bigImgEl : null,
  numImgs : null,

  init : function() {
    var navbar = document.querySelector('.navbar');
    var mainNavbar = document.getElementById('main-navbar');

    // Shorten the navbar after scrolling a little bit down
    if (navbar) {
      window.addEventListener('scroll', function() {
        navbar.classList.toggle('top-nav-short', window.scrollY > 50);
      });
    }

    // On mobile, hide the avatar when expanding the navbar menu
    if (navbar && mainNavbar) {
      mainNavbar.addEventListener('show.bs.collapse', function () {
        navbar.classList.add('top-nav-expanded');
      });
      mainNavbar.addEventListener('hidden.bs.collapse', function () {
        navbar.classList.remove('top-nav-expanded');
      });
    }

    // show the big header image
    main.initImgs();

    // Initialize Bootstrap 5 tooltips
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (tooltipTriggerEl) {
      new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Theme toggle
    var themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      var themeStates = ['auto', 'light', 'dark'];
      var themeIcons = {
        auto: document.getElementById('theme-icon-auto'),
        light: document.getElementById('theme-icon-light'),
        dark: document.getElementById('theme-icon-dark')
      };

      function updateThemeTooltip(state) {
        var tooltipText = themeToggle.getAttribute('data-tooltip-' + state) || '';
        themeToggle.setAttribute('title', tooltipText);
        themeToggle.setAttribute('data-bs-original-title', tooltipText);
        var bsTooltip = bootstrap.Tooltip.getInstance(themeToggle);
        if (bsTooltip) {
          bsTooltip.dispose();
          new bootstrap.Tooltip(themeToggle);
          if (themeToggle.matches(':hover')) {
            bootstrap.Tooltip.getOrCreateInstance(themeToggle).show();
          }
        }
      }

      function updateThemeUI(state) {
        for (var key in themeIcons) {
          if (themeIcons[key]) {
            themeIcons[key].style.display = (key === state) ? '' : 'none';
          }
        }
        if (state === 'dark') {
          document.documentElement.setAttribute('data-theme', 'dark');
        } else if (state === 'light') {
          document.documentElement.setAttribute('data-theme', 'light');
        } else {
          if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.documentElement.setAttribute('data-theme', 'dark');
          } else {
            document.documentElement.removeAttribute('data-theme');
          }
        }
        var hljsDark = document.getElementById('hljs-dark');
        if (hljsDark) {
          var isDark = (state === 'dark') || (state === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
          hljsDark.media = isDark ? 'all' : 'not all';
        }
        updateThemeTooltip(state);
      }

      // Initialize from localStorage
      var savedTheme = localStorage.getItem('theme');
      if (themeStates.indexOf(savedTheme) !== -1) {
        updateThemeUI(savedTheme);
      } else {
        updateThemeUI('auto');
      }

      themeToggle.addEventListener('click', function() {
        var current = localStorage.getItem('theme') || 'auto';
        var next = themeStates[(themeStates.indexOf(current) + 1) % themeStates.length];
        updateThemeUI(next);
        localStorage.setItem('theme', next);
      });
    }
  },

  initImgs : function() {
    // If the page has large images to randomly select from, choose an image
    main.bigImgEl = document.getElementById('header-big-imgs');
    if (!main.bigImgEl) return;
    main.numImgs = parseInt(main.bigImgEl.getAttribute('data-num-img'), 10) || 0;

    // Fade and cycle timings in seconds, configurable via Params
    var fadeDuration = parseFloat(main.bigImgEl.getAttribute('data-fade-duration'));
    if (isNaN(fadeDuration)) fadeDuration = 1;
    if (fadeDuration < 0) fadeDuration = 0;
    var fadeMs = fadeDuration * 1000;
    var cycleInterval = parseFloat(main.bigImgEl.getAttribute('data-cycle-interval'));
    if (isNaN(cycleInterval)) cycleInterval = 6;
    if (cycleInterval < 0) cycleInterval = 0;
    var cycleMs = cycleInterval * 1000;

    // set an initial image
    var imgInfo = main.getImgInfo();
    main.setImg(imgInfo.src, imgInfo.desc, imgInfo.position);

    // If the user prefers reduced motion, skip the cycling animation
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    var header = document.querySelector('.intro-header.big-img');

    // For better UX, prefetch the next image so that it will already be loaded when we want to show it
    var getNextImg = function() {
      var next = main.getImgInfo();

      var prefetchImg = new Image();
      prefetchImg.src = next.src;

      setTimeout(function() {
        var img = document.createElement('div');
        img.className = 'big-img-transition';
        img.style.transitionDuration = fadeDuration + 's';
        img.style.backgroundImage = 'url(' + next.src + ')';
        if (next.position !== null) {
          img.style.backgroundPosition = next.position;
        }
        header.prepend(img);
        setTimeout(function() { img.style.opacity = '1'; }, 50);

        // after the animation of fading in the new image is done, prefetch the next one
        setTimeout(function() {
          main.setImg(next.src, next.desc, next.position);
          img.remove();
          getNextImg();
        }, fadeMs);
      }, cycleMs);
    };

    // If there are multiple images, cycle through them
    if (main.numImgs > 1) {
      getNextImg();
    }
  },

  getImgInfo : function() {
    var randNum = Math.floor((Math.random() * main.numImgs) + 1);
    return {
      src : main.bigImgEl.getAttribute('data-img-src-' + randNum),
      desc : main.bigImgEl.getAttribute('data-img-desc-' + randNum),
      position : main.bigImgEl.getAttribute('data-img-position-' + randNum)
    };
  },

  setImg : function(src, desc, position) {
    var header = document.querySelector('.intro-header.big-img');
    header.style.backgroundImage = 'url(' + src + ')';
    // Reset background-position if the previous image set one.
    header.style.backgroundPosition = position !== null ? position : '';

    var imageDesc = document.querySelector('.img-desc');
    if (desc === null) {
      imageDesc.style.display = 'none';
      return;
    }
    imageDesc.textContent = '';
    // Markdown links in the description become anchors: [text](url)
    var mdLinkRe = /\[(.*?)\]\((.+?)\)/;
    var splitDesc = desc.split(mdLinkRe);
    // After split, every 3rd element is text, then link text, then link url
    splitDesc.forEach(function (element, index) {
      if (index % 3 === 0) {
        imageDesc.append(element);
      } else if (index % 3 === 2) {
        var link = document.createElement('a');
        link.href = element;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = splitDesc[index - 1];
        imageDesc.append(link);
      }
    });
    imageDesc.style.display = '';
  }
};

document.addEventListener('DOMContentLoaded', main.init);
/**
 * Add copy button to code block
 */
document.addEventListener('DOMContentLoaded', () => {
  const highlights = document.querySelectorAll('.row div.highlight');
  highlights.forEach((highlight) => {
      const copyButton = document.createElement('button');
      copyButton.classList.add('copyCodeButton', 'btn', 'btn-sm', 'btn-outline-secondary');
      copyButton.setAttribute('title', 'Copy to clipboard');
      copyButton.innerHTML = '<i class="fa-regular fa-copy"></i>';
      highlight.appendChild(copyButton);

      const codeBlock = highlight.querySelector('code[data-lang]');
      if (!codeBlock) return;

      copyButton.addEventListener('click', () => {
          const codeBlockClone = codeBlock.cloneNode(true);

          const lineNumbers = codeBlockClone.querySelectorAll('.ln');
          lineNumbers.forEach(ln => ln.remove());

          const codeText = codeBlockClone.textContent.replace(/\n$/, '');

          navigator.clipboard.writeText(codeText)
              .then(() => {
                  copyButton.innerHTML = '<i class="fa-solid fa-check"></i>';
                  copyButton.classList.remove('btn-outline-secondary');
                  copyButton.classList.add('btn-success');

                  setTimeout(() => {
                      copyButton.innerHTML = '<i class="fa-regular fa-copy"></i>';
                      copyButton.classList.remove('btn-success');
                      copyButton.classList.add('btn-outline-secondary');
                  }, 1000);
              })
              .catch((err) => {
                  alert('Failed to copy text');
                  console.error('Something went wrong', err);
              });
      });
  });
});

;
/*
  Put this file in /assets/js/load-photoswipe.js
  Documentation and licence at https://github.com/liwenyip/hugo-easy-gallery/
*/

/* PhotoSwipe 5 integration for Beautiful Hugo */
document.addEventListener('DOMContentLoaded', function () {
    var items = [];
    var figureEls = [];

    function isLightboxFigure(figure) {
        return !figure.classList.contains('no-photoswipe') && figure.querySelector('a');
    }

    // Scan all <figure> elements and build the slide data array.
    document.querySelectorAll('figure').forEach(function (figure) {
        if (!isLightboxFigure(figure)) return;

        var a = figure.querySelector('a');
        var sizeAttr = a.dataset.size;
        var width = parseInt(a.dataset.pswpWidth, 10) || (sizeAttr ? parseInt(sizeAttr.split('x')[0], 10) : 0);
        var height = parseInt(a.dataset.pswpHeight, 10) || (sizeAttr ? parseInt(sizeAttr.split('x')[1], 10) : 0);

        var figcaption = figure.querySelector('figcaption');
        var img = figure.querySelector('img');

        items.push({
            src: a.getAttribute('href'),
            width: width,
            height: height,
            alt: (img && img.getAttribute('alt')) || '',
            caption: figcaption ? figcaption.innerHTML : ''
        });
        figureEls.push(figure);
    });

    if (!items.length) return;

    // Resolve all missing dimensions, pre-caching images in the process.
    Promise.all(items.map(function (item) {
        if (item.width > 0 && item.height > 0) {
            return Promise.resolve(item);
        }
        return new Promise(function (resolve) {
            var img = new Image();
            img.onload = function () {
                item.width = img.naturalWidth;
                item.height = img.naturalHeight;
                resolve(item);
            };
            img.onerror = function () {
                item.width = 800;
                item.height = 600;
                resolve(item);
            };
            // Start loading without blocking UI
            img.src = item.src;
        });
    })).then(function () {
        // Lightbox options kept minimal – rely on PhotoSwipe 5 defaults
        var lightbox = new PhotoSwipeLightbox({
            dataSource: items,
            pswpModule: PhotoSwipe,
            bgOpacity: 1,
            showHideAnimationType: 'fade',
            padding: { top: 40, bottom: 40, left: 40, right: 40 }
        });

        lightbox.on('uiRegister', function () {
            lightbox.pswp.ui.registerElement({
                name: 'default-caption',
                order: 9,
                isButton: false,
                appendTo: 'root',
                onInit: function (el) {
                    el.style.position = 'absolute';
                    el.style.bottom = '15px';
                    el.style.left = '0';
                    el.style.right = '0';
                    el.style.padding = '0 20px';
                    el.style.color = 'rgba(255, 255, 255, 0.7)';
                    el.style.fontSize = '14px';
                    el.style.textAlign = 'center';
                    el.style.pointerEvents = 'none';

                    lightbox.pswp.on('change', function () {
                        var slide = lightbox.pswp.currSlide;
                        if (slide && slide.data && slide.data.caption) {
                            el.innerHTML = slide.data.caption;
                            var attrLink = el.querySelector('a');
                            if (attrLink) {
                                attrLink.style.pointerEvents = 'auto';
                                attrLink.style.color = 'rgba(255, 255, 255, 0.8)';
                            }
                            var attr = el.querySelector('p.attr');
                            if (attr) {
                                attr.style.fontSize = '0.9em';
                                attr.style.opacity = '0.8';
                            }
                        } else {
                            el.innerHTML = '';
                        }
                    });
                }
            });
        });

        lightbox.init();

        // Wire up click handlers.
        figureEls.forEach(function (figure, idx) {
            figure.addEventListener('click', function (event) {
                if (event.target.closest('figcaption a')) return;
                event.preventDefault();
                lightbox.loadAndOpen(idx);
            });
        });
    });
});

;
(function () {
  'use strict';

  // --- fuse provider ---
  // Downloads the JSON index built by layouts/_partials/search_index.json.html
  // and wraps Fuse.js in the engine interface shared with js/search-hugo.js:
  //   getEngine() -> Promise<engine>
  //   engine.search(query, { limit, offset }) -> Promise<{ total, results }>
  //   engine.lucky(query) -> Promise<hit | null>
  // Hits are { title, url, excerpt } objects.

  var cachedEnginePromise = null;

  function fetchSearchIndex(url) {
    return fetch(url)
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Network response was not ok: ' + response.status + ' ' + response.statusText);
        }

        return response.text();
      })
      .then(function (text) {
        try {
          return JSON.parse(text);
        } catch (parseError) {
          console.error('JSON parse error. Content start:', text.substring(0, 100));
          throw parseError;
        }
      });
  }

  function createFuseEngine(searchIndex) {
    var fuse = new Fuse(searchIndex, {
      // Weights are relative: headings outrank the body text.
      keys: [
        { name: 'title', weight: 0.4 },
        { name: 'headings', weight: 0.3 },
        { name: 'excerpt', weight: 0.2 },
        { name: 'content', weight: 0.1 }
      ],
      threshold: 0.3,
      includeScore: true,
      ignoreLocation: true,
      isCaseSensitive: false
    });

    return {
      search: function (query, options) {
        options = options || {};
        var hits = fuse.search(query).map(function (result) {
          return result.item;
        });
        var offset = options.offset || 0;
        var results = options.limit
          ? hits.slice(offset, offset + options.limit)
          : hits.slice(offset);
        return Promise.resolve({ total: hits.length, results: results });
      },
      lucky: function (query) {
        var results = fuse.search(query, { limit: 1 });
        return Promise.resolve(results.length > 0 ? results[0].item : null);
      }
    };
  }

  // --- BeautifulHugoSearch global ---

  function getProviderConfig() {
    return window.searchProviderConfig || {};
  }

  window.BeautifulHugoSearch = {
    getEngine: function () {
      if (!cachedEnginePromise) {
        var config = getProviderConfig();
        cachedEnginePromise = fetchSearchIndex(config.searchIndexURL)
          .then(createFuseEngine);
      }

      return cachedEnginePromise;
    }
  };
})();

;
(function () {
  'use strict';

  // --- navbar search UI ---
  // Depends on window.BeautifulHugoSearch (js/search-fuse.js or
  // js/search-hugo.js) and the window.searchProviderConfig block that
  // nav-search.html emits. The engine search() is asynchronous (it may
  // fetch index chunks), so responses carry a sequence number and stale
  // ones are dropped.

  var searchEngine = null;
  var searchLoadingPromise = null;
  var debounceTimer = null;
  var searchSeq = 0;

  function loadSearch(callback) {
    if (searchEngine) { callback(); return; }
    if (searchLoadingPromise) {
      searchLoadingPromise.then(callback).catch(function () {});
      return;
    }

    searchLoadingPromise = window.BeautifulHugoSearch.getEngine()
      .then(function (engine) {
        searchEngine = engine;
        callback();
      })
      .catch(function (e) {
        console.error('navbar-search: failed to load search engine', e);
      })
      .finally(function () {
        searchLoadingPromise = null;
      });
  }

  function openSearch() {
    var overlay = document.getElementById('navbar-search-overlay');
    var input = document.getElementById('navbar-search-input');
    var avatar = document.querySelector('.navbar-custom .avatar-container');
    var navbar = document.querySelector('.navbar-custom');
    if (!overlay) return;
    overlay.classList.add('open');
    overlay.removeAttribute('aria-hidden');
    if (avatar) avatar.style.visibility = 'hidden';
    if (navbar) navbar.classList.add('navbar-search-active');
    if (input) { input.focus(); input.select(); }
    loadSearch(function () {}); // pre-load the engine in background
    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('click', handleOutsideClick);
  }

  function closeSearch() {
    var overlay = document.getElementById('navbar-search-overlay');
    var results = document.getElementById('navbar-search-results');
    var avatar = document.querySelector('.navbar-custom .avatar-container');
    var navbar = document.querySelector('.navbar-custom');
    if (!overlay) return;
    clearTimeout(debounceTimer);
    searchSeq++;
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    if (avatar) avatar.style.visibility = '';
    if (navbar) navbar.classList.remove('navbar-search-active');
    if (results) results.innerHTML = '';
    document.removeEventListener('keydown', handleKeydown);
    document.removeEventListener('click', handleOutsideClick);
    var toggle = document.getElementById('search-toggle');
    if (toggle) toggle.focus();
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      closeSearch();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      navigateResults(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      navigateResults(-1);
    }
  }

  function handleOutsideClick(e) {
    var overlay = document.getElementById('navbar-search-overlay');
    var toggle = document.getElementById('search-toggle');
    if (overlay && toggle && !overlay.contains(e.target) && !toggle.contains(e.target)) {
      closeSearch();
    }
  }

  function navigateResults(dir) {
    var results = document.getElementById('navbar-search-results');
    var input = document.getElementById('navbar-search-input');
    if (!results) return;
    var items = Array.from(results.querySelectorAll('.navbar-search-result-item'));
    var currentIdx = items.indexOf(document.activeElement);
    if (dir === 1) {
      if (currentIdx < items.length - 1) items[currentIdx + 1].focus();
    } else {
      if (currentIdx <= 0) { if (input) input.focus(); }
      else items[currentIdx - 1].focus();
    }
  }

  function decodeHtml(text) {
    if (!text) return '';
    return new DOMParser().parseFromString(text, 'text/html').body.textContent || '';
  }

  function escapeHtml(text) {
    if (!text) return '';
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function doSearch(query, seq) {
    if (seq !== searchSeq) return;
    if (!searchEngine) { loadSearch(function () { doSearch(query, seq); }); return; }

    searchEngine.search(query, { limit: 8 }).then(function (response) {
      if (seq !== searchSeq) return;
      renderHits(query, (response && response.results) || []);
    }).catch(function (e) {
      if (seq !== searchSeq) return;
      console.error('navbar-search: search failed', e);
    });
  }

  function renderHits(query, hits) {
    var results = document.getElementById('navbar-search-results');
    if (!results) return;
    var cfg = window.searchConfig || {};

    if (hits.length === 0) {
      results.innerHTML = '<div class="navbar-search-no-results">' +
        escapeHtml(cfg.noResultsText || 'No results for ') +
        '<strong>' + escapeHtml(query) + '</strong></div>';
      return;
    }

    var html = '';
    hits.forEach(function (hit) {
      var title = hit.title || cfg.untitledText || 'Untitled';
      html += '<a class="navbar-search-result-item" href="' + escapeHtml(hit.url) + '">';
      html += '<span class="navbar-search-result-title">' + escapeHtml(decodeHtml(title)) + '</span>';
      if (hit.excerpt) {
        html += '<span class="navbar-search-result-excerpt">' + escapeHtml(decodeHtml(hit.excerpt)) + '</span>';
      }
      html += '</a>';
    });
    results.innerHTML = html;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var toggle = document.getElementById('search-toggle');
    var closeBtn = document.getElementById('navbar-search-close');
    var input = document.getElementById('navbar-search-input');

    if (!toggle) return;

    toggle.addEventListener('click', function () {
      var overlay = document.getElementById('navbar-search-overlay');
      if (overlay && overlay.classList.contains('open')) {
        closeSearch();
      } else {
        openSearch();
      }
    });

    if (closeBtn) closeBtn.addEventListener('click', closeSearch);

    if (input) {
      var results = document.getElementById('navbar-search-results');
      input.addEventListener('input', function () {
        clearTimeout(debounceTimer);
        var seq = ++searchSeq;
        if (results) results.innerHTML = '';
        var query = this.value.trim();
        if (query.length < 2) return;
        debounceTimer = setTimeout(function () { doSearch(query, seq); }, 300);
      });

      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (results) {
            var first = results.querySelector('.navbar-search-result-item');
            if (first) { first.click(); return; }
          }
          // Fall back to search page if configured
          var searchPageURL = window.searchProviderConfig && window.searchProviderConfig.searchPageURL;
          if (searchPageURL && this.value.trim()) {
            window.location.href = searchPageURL + '?q=' + encodeURIComponent(this.value.trim());
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          navigateResults(1);
        }
      });
    }
  });
})();
