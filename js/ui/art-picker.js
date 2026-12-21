// Martial art dropdown with an icon before each name. A native <select> cannot show
// images, so this is a select-only combobox that follows the ARIA listbox pattern.
// Keys: Enter/Space/ArrowDown open; ArrowUp/Down/Home/End move; Enter/Space choose;
// Escape or Tab closes.
// Category headings fold their families and arts with a mouse or touch click. Folding is
// not keyboard-operable yet; keyboard users can reach every art while a category is open.
(function () {
  'use strict';

  let idCounter = 0;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // root: container element the picker fills.
  // opts.arts: [{ category, family, name, icon? }] in display order.
  // opts.familyIcons: { [family]: src } logos shown before family headings.
  // opts.labelId: id of the visible label, used for aria-labelledby.
  // opts.onChange(value): called with the chosen art name, or '' for none.
  function createArtPicker(root, opts) {
    const uid = 'art-picker-' + ++idCounter;
    const listId = uid + '-list';
    const valueId = uid + '-value';

    const button = el('div', 'art-picker-button');
    button.setAttribute('role', 'combobox');
    button.setAttribute('tabindex', '0');
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', listId);
    button.setAttribute('aria-labelledby', opts.labelId + ' ' + valueId);

    const valueEl = el('span', 'art-picker-value');
    valueEl.id = valueId;
    button.appendChild(valueEl);

    const list = el('ul', 'art-picker-list');
    list.id = listId;
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-labelledby', opts.labelId);
    list.hidden = true;

    // items[i] is one selectable option; index 0 is the "none" choice.
    // item.bucket is the category it belongs to (null for "none").
    const items = [];
    const categories = [];
    let currentBucket = null;

    function track(node) {
      if (currentBucket) currentBucket.nodes.push(node);
    }

    function addItem(value, art) {
      const li = el('li', 'art-option');
      li.id = uid + '-opt-' + items.length;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      if (art && art.icon) li.appendChild(iconNode(art.icon));
      li.appendChild(el('span', '', art ? art.name : '—'));
      list.appendChild(li);
      items.push({ value, art, li, bucket: currentBucket, disabled: false });
      track(li);
    }

    function iconNode(src, className) {
      const img = el('img', className || 'art-icon');
      img.src = src;
      img.alt = '';
      img.width = 24;
      img.height = 24;
      img.loading = 'lazy';
      // A missing icon just disappears; the name is still shown.
      img.addEventListener('error', () => img.remove());
      return img;
    }

    // Family headings are not selectable. The logo, if any, sits before the name.
    function addFamilyHeading(text, iconSrc) {
      const li = el('li', 'art-family-label');
      li.setAttribute('role', 'presentation');
      if (iconSrc) li.appendChild(iconNode(iconSrc, 'art-family-icon'));
      li.appendChild(el('span', '', text));
      list.appendChild(li);
      track(li);
    }

    // Category headings are buttons that fold the families and arts under them.
    function addCategory(name) {
      const li = el('li', 'art-category');
      li.setAttribute('role', 'presentation');
      const toggle = el('button', 'art-category-toggle', name);
      toggle.type = 'button';
      toggle.tabIndex = -1;
      toggle.setAttribute('aria-expanded', 'true');
      li.appendChild(toggle);
      list.appendChild(li);

      const bucket = { li, toggle, expanded: true, nodes: [] };
      toggle.addEventListener('click', () => setExpanded(bucket, !bucket.expanded));
      categories.push(bucket);
      return bucket;
    }

    addItem('', null);
    let lastCategory = null;
    let lastFamily = null;
    for (const art of opts.arts) {
      if (art.category !== lastCategory) {
        lastCategory = art.category;
        lastFamily = null;
        currentBucket = addCategory(art.category);
      }
      if (art.family !== lastFamily) {
        lastFamily = art.family;
        addFamilyHeading(art.family, opts.familyIcons && opts.familyIcons[art.family]);
      }
      addItem(art.name, art);
    }

    root.append(button, list);

    let value = '';
    let activeIndex = 0;
    let open = false;

    function indexOf(v) {
      return Math.max(0, items.findIndex((it) => it.value === v));
    }

    function renderValue() {
      const current = items[indexOf(value)];
      valueEl.textContent = '';
      if (current.art && current.art.icon) valueEl.appendChild(iconNode(current.art.icon));
      valueEl.appendChild(el('span', '', current.art ? current.art.name : '—'));
      for (const it of items) {
        it.li.setAttribute('aria-selected', String(it.value === value));
      }
    }

    // Options a keyboard user can land on: visible and not disabled.
    function visibleIndexes() {
      return items.map((_, i) => i).filter((i) => !items[i].li.hidden && !items[i].disabled);
    }

    function setActive(index) {
      const prev = items[activeIndex];
      if (prev) prev.li.classList.remove('active');
      activeIndex = index;
      const next = items[activeIndex];
      next.li.classList.add('active');
      button.setAttribute('aria-activedescendant', next.li.id);
      next.li.scrollIntoView({ block: 'nearest' });
    }

    // Moves the highlight by `step` visible options, wrapping at the ends.
    function move(step) {
      const vis = visibleIndexes();
      const pos = vis.indexOf(activeIndex);
      const from = pos === -1 ? (step > 0 ? -1 : vis.length) : pos;
      setActive(vis[(from + step + vis.length) % vis.length]);
    }

    function setExpanded(bucket, expanded) {
      bucket.expanded = expanded;
      bucket.toggle.setAttribute('aria-expanded', String(expanded));
      bucket.li.classList.toggle('collapsed', !expanded);
      for (const node of bucket.nodes) node.hidden = !expanded;
      // Do not leave the highlight on an option that just got hidden.
      if (open && items[activeIndex].li.hidden) setActive(0);
    }

    function openList() {
      if (open) return;
      // Show the category that holds the current choice, so it is visible when the list opens.
      const current = items[indexOf(value)];
      if (current.bucket && !current.bucket.expanded) setExpanded(current.bucket, true);
      open = true;
      list.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      setActive(indexOf(value));
    }

    function closeList() {
      if (!open) return;
      open = false;
      list.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      button.removeAttribute('aria-activedescendant');
      items[activeIndex].li.classList.remove('active');
    }

    // Greys out the option for `v` (the art the other slot already uses). '' disables nothing.
    function setBlockedValue(v) {
      for (const it of items) {
        it.disabled = !!v && it.value === v;
        it.li.setAttribute('aria-disabled', String(it.disabled));
        it.li.classList.toggle('disabled', it.disabled);
        it.li.title = it.disabled ? 'Already chosen for the other martial art' : '';
      }
      if (open && items[activeIndex].disabled) setActive(0);
    }

    function choose(index) {
      if (items[index].disabled) return;
      const next = items[index].value;
      closeList();
      setValue(next);
      opts.onChange(next);
    }

    function setValue(v) {
      value = v || '';
      renderValue();
    }

    button.addEventListener('click', () => (open ? closeList() : openList()));

    button.addEventListener('keydown', (event) => {
      if (!open) {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
          event.preventDefault();
          openList();
        }
        return;
      }
      switch (event.key) {
        case 'ArrowDown':
          move(1);
          break;
        case 'ArrowUp':
          move(-1);
          break;
        case 'Home':
          setActive(visibleIndexes()[0]);
          break;
        case 'End': {
          const vis = visibleIndexes();
          setActive(vis[vis.length - 1]);
          break;
        }
        case 'Enter':
        case ' ':
          choose(activeIndex);
          break;
        case 'Escape':
          closeList();
          break;
        case 'Tab':
          closeList();
          return;
        default:
          return;
      }
      event.preventDefault();
    });

    // Mouse selection. mousedown keeps focus on the button.
    list.addEventListener('mousedown', (event) => event.preventDefault());
    list.addEventListener('click', (event) => {
      const li = event.target.closest('.art-option');
      if (!li) return;
      choose(items.findIndex((it) => it.li === li));
    });

    document.addEventListener('click', (event) => {
      if (open && !root.contains(event.target)) closeList();
    });

    renderValue();

    return {
      setValue,
      setBlockedValue,
      getValue: () => value,
    };
  }

  window.WWM.ui = window.WWM.ui || {};
  window.WWM.ui.createArtPicker = createArtPicker;
})();
