/* Milad Moghadam · portfolio interactions. Content and links live in each language's HTML. */
;(() => {
  'use strict'
  const $ = (selector, root = document) => root.querySelector(selector)
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]
  const clone = (selector) => $(selector).content.cloneNode(true)
  const rtl = document.documentElement.dir === 'rtl'
  const language = document.documentElement.lang
  try { localStorage.setItem('portfolio-language', language === 'fa' ? 'fa' : 'en') } catch {}
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const processorURL = new URL('processor.js', document.currentScript.src).href
  const digits = (value) => (rtl ? String(value).replace(/[0-9]/g, (n) => '۰۱۲۳۴۵۶۷۸۹'[n]) : String(value))

  function setupNavigation() {
    const header = $('header')
    const menu = $('.hamburger')
    const switcher = $('.language')
    const links = $$('a[href^="#"]', header)
    const sections = $$('main section[id]')
    const menuLabel = menu.getAttribute('aria-label')
    const defaults = switcher.getAttribute('href')
    const destination = location.protocol === 'file:' ? defaults : defaults.replace(/index\.html$/, '')
    let active,
      frame = 0

    function setOpen(open) {
      header.classList.toggle('open', open)
      menu.setAttribute('aria-expanded', open)
      menu.setAttribute('aria-label', open ? menu.dataset.close : menuLabel)
    }
    function update() {
      frame = 0
      const max = document.documentElement.scrollHeight - innerHeight
      const current = sections
        .filter((s) => s.getBoundingClientRect().top <= Math.max(110, innerHeight * 0.32))
        .at(-1)
      const id = scrollY >= max - 2 ? sections.at(-1).id : current?.id || 'home'
      if (active !== id) {
        active = id
        for (const a of links) {
          if (a.hash === '#' + active) a.setAttribute('aria-current', 'location')
          else a.removeAttribute('aria-current')
        }
        switcher.setAttribute('href', destination + (active === 'home' ? '' : '#' + active))
      }
      header.classList.toggle('scrolled', scrollY > 24)
      header.style.setProperty('--progress', max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0)
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    menu.addEventListener('click', () => setOpen(!header.classList.contains('open')))
    header.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false)
    })
    header.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && header.classList.contains('open')) {
        setOpen(false)
        menu.focus()
      }
    })
    for (const name of ['focusin', 'pointerdown']) {
      document.addEventListener(name, (e) => {
        if (header.classList.contains('open') && !header.contains(e.target)) setOpen(false)
      })
    }
    matchMedia('(min-width: 861px)').addEventListener('change', () => setOpen(false))
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    window.addEventListener('pageshow', queue)
    update()
    const hash = location.hash
    const target = document.getElementById(hash.slice(1).split('/')[0])
    const anchorGuard = new AbortController()
    if (target) {
      // Font metrics can move a deep link under the header on a cold mobile visit.
      const stopAligning = () => anchorGuard.abort()
      for (const name of ['pointerdown', 'wheel', 'touchstart', 'keydown'])
        window.addEventListener(name, stopAligning, {
          once: true,
          passive: true,
          signal: anchorGuard.signal,
        })
      const align = () => {
        if (!anchorGuard.signal.aborted && location.hash === hash) {
          target.scrollIntoView({ behavior: 'instant' })
          queue()
        }
      }
      if (!scrollY) align()
      document.fonts.ready.then(() => {
        align()
        stopAligning()
      })
    }
  }

  function setupEffects() {
    const light = $('.spot')

    const motion = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')
    const buttons = [...document.querySelectorAll('.action')]
    let raf = 0,
      x = innerWidth * 0.45,
      y = innerHeight * 0.45,
      px = x,
      py = y
    const reset = () => {
      cancelAnimationFrame(raf)
      raf = 0
      light.style.opacity = '0'
      buttons.forEach((el) => el.style.removeProperty('translate'))
    }
    function move() {
      if (dirty) { positionButtons(); dirty = false }
      x += (px - x) * 0.12
      y += (py - y) * 0.12
      light.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
      raf = Math.abs(x - px) + Math.abs(y - py) > 0.6 ? requestAnimationFrame(move) : 0
    }
    let dirty = false
    function onMove(e) {
      if (!motion.matches || e.pointerType === 'touch') return
      dirty = true
      px = e.clientX
      py = e.clientY
      light.style.opacity = '1'
      if (!raf) raf = requestAnimationFrame(move)
    }
    function positionButtons() {
      const offsets = buttons.map((el) => {
        const rect = el.getBoundingClientRect()
        const dx = px - rect.left - rect.width / 2,
          dy = py - rect.top - rect.height / 2
        return Math.abs(dx) < rect.width / 2 + 25 && Math.abs(dy) < rect.height / 2 + 22
          ? dx * 0.038 + 'px ' + dy * 0.07 + 'px'
          : ''
      })
      buttons.forEach((el, i) => (el.style.translate = offsets[i]))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', reset)
    motion.addEventListener('change', reset)
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.classList.add('in')
            observer.unobserve(target)
          }
        })
      },
      { rootMargin: '0px 0px -2% 0px' }
    )
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
  }

  function setupFooter() {
    $('footer small bdi').textContent = digits(new Date().getFullYear())
    const spark = $('.spark')
    spark.addEventListener('click', () => {
      spark.classList.add('lit')
      if (reduceMotion.matches) setTimeout(() => spark.classList.remove('lit'), 300)
    })
    spark.addEventListener('animationend', () => spark.classList.remove('lit'))
  }

  function onOutsideClick(dialog, close) {
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog) return
      const { left, right, top, bottom } = dialog.getBoundingClientRect()
      if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) close()
    })
  }

  function setupResume() {
    const modal = $('.pdf-dialog')
    // Local files open in the built-in PDF viewer. Online links download the document directly.
    if (location.protocol === 'file:') {
      const icon = $('.modal-top a svg', modal)
      for (const link of $$('a.action[download]')) {
        link.removeAttribute('download')
        link.target = '_blank'
        link.rel = 'noreferrer'
        link.replaceChildren(icon.cloneNode(true), modal.dataset.open)
      }
    }
    for (const button of $$('.resume-block button')) {
      button.addEventListener('click', () => {
        modal.showModal()
        modal.scrollTop = 0
      })
    }
    const close = () => modal.close()
    $('.modal-top button', modal).addEventListener('click', close)
    onOutsideClick(modal, close)
  }

  // Use one set of HTML articles for mobile, desktop and the project viewer.
  function readWebsite(article) {
    const link = $('.site-row', article)
    return {
      article,
      slug: link.dataset.preview,
      name: $('strong', link).textContent.trim(),
      image: $('img', link),
      mobile: link.dataset.mobile,
      credit: link.dataset.credit,
      tools: link.dataset.tools,
      original: link.dataset.original,
      summary: $('p', article).textContent.trim().replace(/\s+/g, ' '),
      external: $('.static-links a', article),
    }
  }

  function setupGallery(websites) {
    const list = $('.site-list')
    const preview = $('#site-preview')
    if (!websites.length) {
      $('.web-work').hidden = true
      return
    }
    const buttons = websites.map(({ article }, index) => {
      const button = document.createElement('button')
      button.className = 'site-row'
      button.setAttribute('aria-controls', preview.id)
      button.append(...$('.site-row', article).cloneNode(true).childNodes)
      button.addEventListener('click', () => show(index))
      button.addEventListener('keydown', (event) => {
        const choices = {
          Home: 0,
          End: websites.length - 1,
          ArrowUp: (index + websites.length - 1) % websites.length,
          ArrowDown: (index + 1) % websites.length,
        }
        const next = choices[event.key]
        if (typeof next !== 'number') return
        event.preventDefault()
        show(next)
        buttons[next].focus()
      })
      list.append(button)
      return button
    })
    function show(index) {
      const item = websites[index]
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === index))
      const card = clone('#preview-card')
      const screenshot = item.image.cloneNode()
      screenshot.removeAttribute('srcset')
      screenshot.alt = item.image.dataset.alt
      const photo = $('.preview', card)
      photo.prepend(screenshot)
      photo.setAttribute('aria-label', preview.dataset.label + ' · ' + item.name)
      for (const link of $$('a', card)) {
        link.setAttribute('href', item.image.getAttribute('src'))
        link.dataset.preview = item.slug
      }
      $('h4 a', card).append(item.name)
      $('.site-links', card).append(item.external.cloneNode(true))
      $('p', card).textContent = item.summary
      preview.replaceChildren(card)
    }
    show(0)
  }

  function renderSite(item) {
    const view = clone('#site-view')
    const display = $('.capture-image', view)
    const full = $('.capture-bar a', view)
    const buttons = $$('.capture-bar button', view)
    display.setAttribute('aria-label', full.title + ' · ' + item.name)
    function changeLayout(mobile) {
      const url = mobile ? item.mobile : item.image.getAttribute('src')
      const img = new Image()
      img.alt = item.image.dataset.alt
      img.classList.toggle('phone', mobile)
      img.src = url
      display.replaceChildren(img)
      for (const link of [display, full]) link.setAttribute('href', url)
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === Number(mobile)))
    }
    if (!item.mobile) $('[role=group]', view).hidden = true
    buttons.forEach((b, i) => b.addEventListener('click', () => changeLayout(i === 1)))
    changeLayout(false)
    $('.eyebrow', view).append(item.credit + ' ', $('.web-work .collaborator').cloneNode(true))
    $('.details p', view).textContent = item.summary
    const tags = $('.tags', view)
    if (!item.tools) tags.remove()
    else
      for (const tool of item.tools.split(',')) {
        const tag = document.createElement('li')
        tag.textContent = tool.trim()
        tag.dir = 'auto'
        tags.append(tag)
      }
    $('.project-links', view).append(item.external.cloneNode(true))
    const original = $('.original-site', view)
    if (item.original) {
      $('a', original).href = item.original
      $('bdi', original).textContent = new URL(item.original).hostname
    } else original.remove()
    return view
  }

  // Inlined WebVTT tracks keep subtitles available when the site is opened directly from disk.
  const captions = {
    en: `WEBVTT

00:00:00.000 --> 00:00:04.400
[Soft, plucked strings]
Azin visits Grandma on Yalda Night.

00:00:04.400 --> 00:00:08.300
[A page turns, bells chime]
Azin opens a book of poems by Hafez.

00:00:08.300 --> 00:00:12.600
[Footsteps, a tile clicks into place]
She steps outside into the snow.

00:00:12.600 --> 00:00:17.900
[Music rises]
Colored light falls across the courtyard.

00:00:17.900 --> 00:00:21.900
[Bubbling, soft chimes]
Azin stirs a pot and aligns a rug pattern.

00:00:21.900 --> 00:00:25.800
[Stones clack, footsteps climb the stairs]
Azin heads up to the roof.

00:00:25.800 --> 00:00:30.000
[The music fades as the sun rises]
For those who save us a place.
`,
    fa: `WEBVTT

00:00:00.000 --> 00:00:04.400
[نوای آرام ساز زهی]
آذین شب یلدا به خانهٔ مادربزرگ می‌رود.

00:00:04.400 --> 00:00:08.300
[ورق خوردن کتاب و صدای زنگ]
آذین دیوان حافظ را باز می‌کند.

00:00:08.300 --> 00:00:12.600
[صدای قدم‌ها و جا افتادن کاشی]
آذین به حیاط برفی می‌رود.

00:00:12.600 --> 00:00:17.900
[موسیقی اوج می‌گیرد]
نور رنگی ارسی روی حیاط می‌افتد.

00:00:17.900 --> 00:00:21.900
[صدای قل‌قل و زنگ]
آذین غذا را هم می‌زند و نقش فرش را کامل می‌کند.

00:00:21.900 --> 00:00:25.800
[صدای سنگ‌ریزه‌ها و قدم‌ها روی پله‌ها]
آذین به پشت‌بام می‌رود.

00:00:25.800 --> 00:00:30.000
[با طلوع آفتاب، موسیقی آرام می‌شود]
برای آن که جایمان را نگه می‌دارد.
`,
  }

  function renderGame(item, play) {
    const view = clone('#game-view')
    const video = $('video', view)
    const cover = $('.video-cover', view)
    const error = $('[role=alert]', view)
    const link = $('.preview', item.article).getAttribute('href')
    video.setAttribute('aria-label', item.name + ' · ' + video.dataset.label)
    video.prepend($('track[srclang="' + language + '"]', video))
    for (const track of $$('track', video)) {
      track.src = 'data:text/vtt;charset=utf-8,' + encodeURIComponent(captions[track.srclang])
    }
    $('a', error).setAttribute('href', link)
    video.addEventListener('error', () => {
      error.hidden = false
      cover.hidden = true
    })
    video.src = link
    function start() {
      cover.hidden = true
      video.controls = true
      video.focus({ preventScroll: true })
      video.play().catch(() => {
        /* The native play control allows a retry. */
      })
    }
    cover.append($('.watch', item.article).cloneNode(true))
    cover.addEventListener('click', start)
    cover.hidden = play
    video.controls = play
    const actions = $('.project-links', view)
    actions.before($('.tags', item.article).cloneNode(true))
    actions.replaceWith($('.project-links', item.article).cloneNode(true))
    return view
  }

  function setupSharing(dialog) {
    const button = $('.copy-project', dialog)
    const icon = $('svg', button)
    const status = $('span', button)
    const label = status.textContent
    const field = $('.manual-link', dialog)
    let timer
    function reset() {
      clearTimeout(timer)
      status.textContent = label
      $('svg', button).replaceWith(icon)
      button.hidden = false
      field.hidden = true
    }
    button.addEventListener('click', async () => {
      const address = location.href
      try {
        await navigator.clipboard.writeText(address)
        if (!dialog.open || address !== location.href) return
        clearTimeout(timer)
        $('svg', button).replaceWith(clone('#checked-icon'))
        status.textContent = button.dataset.copied
        timer = setTimeout(reset, 2400)
      } catch {
        if (!dialog.open || address !== location.href) return
        button.hidden = true
        field.hidden = false
        field.value = address
        field.select()
      }
    })
    field.addEventListener('blur', reset)
    return reset
  }

  function setupProjects() {
    const websites = $$('.compact-sites article').map(readWebsite)
    setupGallery(websites)
    const game = $('.featured')
    const items = [
      {
        article: game,
        slug: $('.preview', game).dataset.preview,
        name: $('h3', game).textContent.trim(),
        game: true,
      },
      ...websites,
    ]
    const dialog = $('.project-dialog')
    const footer = $('.demo-footer', dialog)
    const pager = $('.demo-pager', footer)
    const back = $('button:first-child', pager)
    const next = $('button:last-child', pager)
    const title = $('#project-title', dialog)
    const resetCopy = setupSharing(dialog)
    const hash = (item) => '#projects/' + encodeURIComponent(item.slug)
    const pad = (n) => digits(String(n).padStart(2, '0'))
    let current = -1,
      trigger = null

    function clear() {
      const video = $('video', dialog)
      if (video) {
        video.pause()
        video.removeAttribute('src')
        video.load()
      }
      for (const node of $$('.capture,.game-video,.details', dialog)) node.remove()
      resetCopy()
    }
    function show(index, play = false) {
      clear()
      const item = items[index]
      current = index
      dialog.classList.toggle('cinema', !!item.game)
      title.textContent = item.name
      $('bdi', pager).textContent = pad(index + 1) + ' / ' + pad(items.length)
      pager.hidden = items.length < 2
      footer.before(item.game ? renderGame(item, play) : renderSite(item))
      if (!dialog.open) dialog.showModal()
      else if (!dialog.contains(document.activeElement))
        $('.modal-top button', dialog).focus({ preventScroll: true })
      dialog.scrollTop = 0
      if (play && item.game)
        $('video', dialog)
          .play()
          .catch(() => {
            /* Keep the native player available. */
          })
    }
    function dismiss() {
      if (!dialog.open) return
      clear()
      dialog.close()
      const target =
        trigger?.isConnected && trigger.getClientRects().length ? trigger : $('#projects-heading')
      target.focus({ preventScroll: true })
      trigger = null
      current = -1
    }
    function readHash() {
      const index = items.findIndex((item) => hash(item) === location.hash)
      if (index === -1) return dismiss()
      if (!dialog.open && !history.state?.portfolioPreview)
        $('#projects').scrollIntoView({ behavior: 'instant' })
      show(index)
    }
    function close() {
      if (history.state?.portfolioPreview) history.back()
      else {
        history.replaceState(history.state, '', '#projects')
        dismiss()
      }
    }
    function cycle(step) {
      const index = (current + items.length + step) % items.length
      history.replaceState(history.state, '', hash(items[index]))
      show(index)
    }
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[data-preview]')
      if (!link || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const index = items.findIndex((item) => item.slug === link.dataset.preview)
      if (index < 0) return
      event.preventDefault()
      trigger = link
      history.pushState({ portfolioPreview: true }, '', hash(items[index]))
      show(index, link.matches('.game-shortcut,.featured .preview'))
    })
    back.addEventListener('click', () => cycle(-1))
    next.addEventListener('click', () => cycle(1))
    $('.modal-top button', dialog).addEventListener('click', close)
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault()
      close()
    })
    onOutsideClick(dialog, close)
    dialog.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('input,video,textarea,select'))
        return
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        cycle(e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') ? 1 : -1)
      }
    })
    window.addEventListener('hashchange', readHash)
    readHash()
  }

  // Load the standalone 3D engine only when the processor comes into view.
  function loadProcessor() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = processorURL
      script.onload = () => resolve(window.MiladProcessor)
      script.onerror = reject
      document.head.append(script)
    })
  }

  function setupChip() {
    const lab = $('.lab')
    const button = $('.electric', lab)
    const defaultLabel = button.getAttribute('aria-label')
    const guide = $('#chip-guide', lab)
    const layers = $$('.chip-layers button', lab)
    const note = $('.chip-notes p', lab)
    const sound = $('.sound')
    const label = $('.sound-label', sound)
    const silent = label.textContent
    const processor = attachChip(button, $('.chip', lab))
    let audio = null,
      layer = -1
    function choose(index) {
      const open = index >= 0
      const opening = layer < 0 && open
      layer = index
      lab.dataset.layer = index
      lab.classList.toggle('is-open', open)
      button.setAttribute('aria-expanded', open)
      button.setAttribute('aria-label', open ? button.dataset.choose : defaultLabel)
      guide.hidden = !open
      layers.forEach((b, i) => b.setAttribute('aria-pressed', i === index))
      note.textContent = open ? layers[index].dataset.note : ''
      processor.setLayer(index)
      if (audio) chime(audio, 0.093, [329.63, 392, 493.88, 587.33][index + 1])
      if (!open) button.focus({ preventScroll: true })
      if (opening)
        guide.scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'instant' : 'smooth' })
    }
    button.addEventListener('click', (event) => {
      const index = processor.hit(event.clientX, event.clientY, !event.detail)
      if (index != null) choose(index)
    })
    layers.forEach((b, i) => b.addEventListener('click', () => choose(i)))
    $('.chip-close', lab).addEventListener('click', () => choose(-1))
    lab.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && layer >= 0) {
        e.preventDefault()
        choose(-1)
      } else if (e.target.closest('.chip-layers') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault()
        const delta = e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') ? 1 : -1
        choose((layer + delta + layers.length) % layers.length)
        layers[layer].focus({ preventScroll: true })
      }
    })
    if (!window.AudioContext) sound.hidden = true
    sound.addEventListener('click', () => {
      if (audio) {
        audio.close()
        audio = null
      } else {
        audio = new AudioContext()
        chime(audio, 0.082)
      }
      sound.setAttribute('aria-pressed', !!audio)
      label.textContent = audio ? sound.dataset.on : silent
    })
    window.addEventListener('pagehide', (e) => {
      if (e.persisted) return
      processor.dispose()
      audio?.close()
    })
  }

  const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
  function attachChip(button, canvas) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const compact = matchMedia('(max-width:760px), (pointer:coarse)')
    const events = new AbortController()
    const listen = { signal: events.signal }
    let renderer, pose
    let disposed = false,
      visible = false,
      covered = Boolean(document.querySelector('dialog[open]')),
      loading = false,
      lost = false,
      failed = false
    let frame = 0,
      previous = 0,
      next = 0,
      pulseTime = -3000
    let layer = -1
    let spin = 0,
      pitch = 0,
      tiltX = 0,
      tiltY = 0,
      progress = 0,
      returnTimer = 0
    let returning = false
    let drag = null
    let moved = false
    let size = 0,
      slowFrames = 0,
      constrained = false
    function markMode(mode) {
      if (button.dataset.render === mode) return
      button.dataset.render = mode
      button.setAttribute(
        'aria-describedby',
        mode === 'webgl' ? 'chip-description rotate-help' : 'chip-description'
      )
    }
    function schedule() {
      if (!frame && visible && !covered && !document.hidden && renderer && !lost && !disposed)
        frame = requestAnimationFrame(animate)
    }
    function measure() {
      const mobile = compact.matches
      const ratio = constrained ? 1 : clamp(devicePixelRatio, mobile ? 1 : 1.42, mobile ? 1.86 : 2)
      const cap = constrained ? 680 : mobile ? 800 : 1380
      const pixels = Math.max(1, Math.round(Math.min(cap, canvas.clientWidth * ratio)))
      if (renderer && size !== pixels) {
        size = pixels
        renderer.resize(size)
        schedule()
      }
    }
    function animate(now) {
      frame = 0
      if (!renderer || !pose || lost || !visible || covered || document.hidden || disposed) return
      const still = reduced.matches
      const period = 1000 / (compact.matches || constrained ? 30 : 60)
      if (!still && now < next - 0.6) return schedule()
      next = still ? now : now - next > period ? now + period : next + period
      const elapsed = previous ? now - previous : period
      previous = now
      const dt = Math.min(0.056, elapsed / 1000)
      if (!still && !constrained) {
        slowFrames = elapsed > period * 1.72 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
        if (slowFrames > 17) {
          constrained = true
          measure()
        }
      }
      const opening = layer >= 0
      const elapsedPulse = clamp((now - pulseTime) / 830, 0, 1)
      pose.pulse = still ? 0 : Math.sin(elapsedPulse * Math.PI)
      if (!still) pose.time += dt
      const ease = still ? 1 : 1 - Math.exp(-dt * (drag ? 28 : returning ? 4.7 : 8))
      const damp = still ? 1 : 1 - Math.exp(-dt * 7.9)
      pose.yaw += (spin + tiltX - pose.yaw) * ease
      pose.pitch += (pitch + tiltY - pose.pitch) * ease
      // Smooth acceleration at both ends of the mechanical movement.
      progress = still ? Number(opening) : clamp(progress + dt * (opening ? 1.43 : -1.84), 0, 1)
      pose.expanded = progress * progress * (3 - 2 * progress)
      for (let i = 0; i < pose.focus.length; i++) {
        pose.focus[i] += ((layer === i ? pose.expanded : 0) - pose.focus[i]) * damp
      }
      renderer.draw(pose)
      markMode('webgl')
      if (!still) schedule()
    }
    function pause() {
      cancelAnimationFrame(frame)
      frame = previous = next = 0
    }
    async function load() {
      if (loading || renderer || failed || lost || disposed) return
      loading = true
      markMode('loading')
      try {
        // No Three.js download on devices that cannot create a WebGL context.
        if (!canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })) {
          failed = true
          return
        }
        const { makeChip, restPose } = await loadProcessor()
        if (disposed || lost) return
        renderer = makeChip(canvas, compact.matches)
        pose = restPose()
        if (renderer) {
          measure()
          schedule()
        } else failed = true
      } catch {
        // A blocked WebGL context or an unavailable script still leaves
        // the four local product views and the whole inspector usable.
        failed = true
      } finally {
        if (failed) markMode('fallback')
        loading = false
      }
    }
    function wake() {
      if (visible && !covered && !document.hidden) {
        if (requested && !renderer) void load()
        previous = next = 0
        schedule()
      } else pause()
    }
    // A quick resize or section jump can queue both an exit and an entry.
    // On touchscreens show the lightweight preview until the first interaction.
    let requested = !compact.matches
    if (!requested) {
      markMode('loading')
      const activate = () => {
        if (requested) return
        requested = true
        wake()
      }
      for (const type of ['pointerdown', 'keydown', 'focusin'])
        document.addEventListener(type, activate, { once: true, passive: true, signal: events.signal })
      button.addEventListener('pointerenter', activate, listen)
    }
    const screen = new IntersectionObserver((entries) => {
      visible = entries.at(-1).isIntersecting
      if (!visible) tiltX = tiltY = 0
      wake()
    })
    screen.observe(button)
    // A modal can cover a visible chip without changing its intersection.
    const overlays = new MutationObserver(() => {
      covered = Boolean(document.querySelector('dialog[open]'))
      wake()
    })
    document.querySelectorAll('dialog').forEach((dialog) => {
      overlays.observe(dialog, { attributeFilter: ['open'] })
    })
    const resize = new ResizeObserver(measure)
    resize.observe(canvas)
    function reset() {
      // Return along the shortest arc, even after several full revolutions.
      if (pose) pose.yaw = Math.atan2(Math.sin(pose.yaw), Math.cos(pose.yaw))
      spin = pitch = 0
      returning = true
      clear()
    }
    function release() {
      clear()
      clearTimeout(returnTimer)
      if (!reduced.matches && (spin || pitch)) returnTimer = window.setTimeout(reset, 1000)
    }
    function setLayer(index) {
      if (index < 0 || layer < 0) reset()
      layer = index
      pulseTime = performance.now()
      schedule()
    }
    function clear() {
      tiltX = tiltY = 0
      schedule()
    }
    function down(e) {
      if (!e.isPrimary || e.button !== 0) return
      moved = false
      if (!renderer || lost) return
      clearTimeout(returnTimer)
      returning = false
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, spin, pitch }
      button.setPointerCapture(e.pointerId)
    }
    function track(e) {
      if (!e.isPrimary || !renderer || lost) return
      const r = canvas.getBoundingClientRect()
      if (e.pointerType === 'mouse') clearTimeout(returnTimer)
      if (drag && drag.id === e.pointerId) {
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y
        if (!moved && Math.hypot(dx, dy) < 6) return
        moved = true
        button.dataset.dragging = ''
        spin = drag.spin + (dx / r.width) * 5.8
        pitch = clamp(drag.pitch + (dy / r.width) * 1.2, -0.18, 0.19)
        clear()
      } else if (!reduced.matches && e.pointerType === 'mouse') {
        const amount = layer < 0 ? 1 : 0.47
        tiltX = ((e.clientX - r.left) / r.width - 0.5) * 0.49 * amount
        tiltY = ((e.clientY - r.top) / r.height - 0.5) * 0.27 * amount
        schedule()
      }
    }
    function finish(e) {
      if (!drag || drag.id !== e.pointerId) return
      drag = null
      delete button.dataset.dragging
      if (e.type === 'pointercancel') moved = false
      if (e.pointerType !== 'mouse' || !button.matches(':hover')) release()
    }
    function keyboard(e) {
      if (!renderer || lost || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return
      clearTimeout(returnTimer)
      returning = false
      if (e.key === 'ArrowRight') spin += 0.21
      else if (e.key === 'ArrowLeft') spin -= 0.21
      else if (e.key === 'ArrowUp') pitch = Math.max(-0.18, pitch - 0.075)
      else if (e.key === 'ArrowDown') pitch = Math.min(0.19, pitch + 0.075)
      else if (e.key === 'Home') reset()
      else return
      e.preventDefault()
      // Keyboard focus can return before the observer delivers a visibility change.
      if (!visible) {
        const bounds = button.getBoundingClientRect()
        visible = bounds.bottom > 0 && bounds.top < innerHeight && bounds.right > 0 && bounds.left < innerWidth
      }
      clear()
    }
    function hit(x, y, keyboard) {
      if (moved && !keyboard) {
        moved = false
        return null
      }
      if (layer < 0) return 0
      if (keyboard) return (layer + 1) % 3
      const r = canvas.getBoundingClientRect()
      const nx = (x - r.left) / r.width - 0.5,
        ny = (y - r.top) / r.height - 0.5
      const index = renderer && !lost ? renderer.pick(nx, ny) : clamp(Math.floor((ny + 0.43) * 4), 0, 2)
      return index >= 0 ? index : -1
    }
    button.addEventListener('pointerdown', down, listen)
    button.addEventListener('pointermove', track, listen)
    button.addEventListener('pointerup', finish, listen)
    button.addEventListener('pointercancel', finish, listen)
    button.addEventListener('lostpointercapture', finish, listen)
    button.addEventListener('pointerleave', release, listen)
    button.addEventListener('blur', release, listen)
    button.addEventListener('keydown', keyboard, listen)
    canvas.addEventListener(
      'webglcontextlost',
      (event) => {
        event.preventDefault()
        lost = true
        markMode('fallback')
        pause()
      },
      listen
    )
    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        lost = false
        wake()
      },
      listen
    )
    document.addEventListener('visibilitychange', wake, listen)
    reduced.addEventListener(
      'change',
      () => {
        clearTimeout(returnTimer)
        clear()
        wake()
      },
      listen
    )
    compact.addEventListener('change', measure, listen)
    return {
      setLayer,
      hit,
      dispose() {
        disposed = true
        clearTimeout(returnTimer)
        pause()
        events.abort()
        screen.disconnect()
        overlays.disconnect()
        resize.disconnect()
        renderer?.dispose()
      },
    }
  }

  // Short, softly struck harmonic. Audio starts only after the visitor opts in.
  function chime(audio, volume, frequency = 392) {
    const buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.78), audio.sampleRate)
    const samples = buffer.getChannelData(0)
    for (let i = 0; i < samples.length; i++) {
      const t = i / audio.sampleRate
      const angle = Math.PI * 2 * frequency * t
      const envelope = (1 - Math.exp(-t * 160)) * Math.exp(-t * 7)
      samples[i] =
        (Math.sin(angle) + 0.35 * Math.sin(1.5 * angle) + 0.18 * Math.sin(2.01 * angle)) * volume * envelope
    }
    const source = audio.createBufferSource()
    source.buffer = buffer
    source.connect(audio.destination)
    source.start()
  }

  function setupContact() {
    const button = $('.copy-handle')
    if (!button) return
    const handle = $('.channels bdi')
    const status = $('.copy-status')
    let timer
    button.hidden = false
    button.addEventListener('click', async () => {
      clearTimeout(timer)
      try {
        await navigator.clipboard.writeText(handle.textContent)
        status.textContent = button.dataset.done
      } catch {
        const range = document.createRange()
        range.selectNodeContents(handle)
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        status.textContent = button.dataset.manual
      }
      timer = setTimeout(() => { status.textContent = '' }, 3000)
    })
  }
  setupContact()
  setupNavigation()
  setupResume()
  setupFooter()
  setupProjects()
  setupEffects()
  setupChip()
})()
