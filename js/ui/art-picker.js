// Martial art dropdown with an icon before each name. A native <select> cannot show
// images, so this is a select-only combobox that follows the ARIA listbox pattern.
// Keys: Enter/Space/ArrowDown open; ArrowUp/Down/Home/End move; Enter/Space choose;
// Escape or Tab closes.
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
    const items = [];

    function addItem(value, art) {
      const li = el('li', 'art-option');
      li.id = uid + '-opt-' + items.length;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      if (art && art.icon) li.appendChild(iconNode(art.icon));
      li.appendChild(el('span', '', art ? art.name : '—'));
      list.appendChild(li);
      items.push({ value, art, li });
    }

    function iconNode(src) {
      const img = el('img', 'art-icon');
      img.src = src;
      img.alt = '';
      img.width = 24;
      img.height = 24;
      img.loading = 'lazy';
      // A missing icon just disappears; the name is still shown.
      img.addEventListener('error', () => img.remove());
      return img;
    }

    // Headings are not selectable: category (e.g. Bamboocut), then family (e.g. Bamboocut Wind).
    function addHeading(text, className) {
      const li = el('li', className, text);
      li.setAttribute('role', 'presentation');
      list.appendChild(li);
    }

    addItem('', null);
    let lastCategory = null;
    let lastFamily = null;
    for (const art of opts.arts) {
      if (art.category !== lastCategory) {
        lastCategory = art.category;
        lastFamily = null;
        addHeading(art.category, 'art-category-label');
      }
      if (art.family !== lastFamily) {
        lastFamily = art.family;
        addHeading(art.family, 'art-family-label');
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

    function setActive(index) {
      const prev = items[activeIndex];
      if (prev) prev.li.classList.remove('active');
      activeIndex = (index + items.length) % items.length;
      const next = items[activeIndex];
      next.li.classList.add('active');
      button.setAttribute('aria-activedescendant', next.li.id);
      next.li.scrollIntoView({ block: 'nearest' });
    }

    function openList() {
      if (open) return;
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

    function choose(index) {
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
          setActive(activeIndex + 1);
          break;
        case 'ArrowUp':
          setActive(activeIndex - 1);
          break;
        case 'Home':
          setActive(0);
          break;
        case 'End':
          setActive(items.length - 1);
          break;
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
      getValue: () => value,
    };
  }

  window.WWM.ui = window.WWM.ui || {};
  window.WWM.ui.createArtPicker = createArtPicker;
})();
