const STORAGE_KEY = 'waitlist_entries';
  const form = document.getElementById('waitlist-form');
  const submitBtn = document.getElementById('ticket-submit-btn');
  const countEl = document.getElementById('ticket-count');
  const errorEl = document.getElementById('form-error');
  const successEl = document.getElementById('ticket-success');
  const successNumEl = document.getElementById('success-num');
  const dupeNoteEl = document.getElementById('success-dupe-note');
  const planSelect = document.getElementById('wl-plan');

  function pad(n){ return String(n).padStart(3,'0'); }

  async function loadEntries(){
    try{
      const res = await window.storage.get(STORAGE_KEY, true);
      return res && res.value ? JSON.parse(res.value) : [];
    }catch(e){
      return [];
    }
  }

  async function saveEntries(entries){
    try{
      const res = await window.storage.set(STORAGE_KEY, JSON.stringify(entries), true);
      return !!res;
    }catch(e){
      return false;
    }
  }

  function renderCount(entries){
    const n = entries.length;
    if(n === 0){
      countEl.textContent = 'Be one of the first to join.';
    } else if(n === 1){
      countEl.textContent = '1 business already on the list.';
    } else {
      countEl.textContent = n + ' businesses already on the list.';
    }
  }

  async function init(){
    const entries = await loadEntries();
    renderCount(entries);
  }

  // Build the mobile "separate boxes" pricing view directly from the
  // desktop table's markup, so the table stays the single source of
  // truth for plan data and the two views can never drift out of sync.
  function buildPriceCards(){
    const table = document.querySelector('.price-table');
    const container = document.getElementById('price-cards');
    if(!table || !container) return;

    const headerCells = table.querySelectorAll('thead th');
    const plans = [];

    for(let i = 1; i < headerCells.length; i++){
      const th = headerCells[i];
      const badgeEl = th.querySelector('.featured-tag');
      const nameEl = th.querySelector('.tier-name');
      const priceEl = th.querySelector('.tier-price');
      const periodEl = th.querySelector('.tier-period');
      const ctaEl = th.querySelector('.tier-cta');
      plans.push({
        featured: th.classList.contains('col-featured'),
        badge: badgeEl ? badgeEl.textContent.trim() : '',
        name: nameEl ? nameEl.textContent.trim() : '',
        price: priceEl ? priceEl.textContent.trim() : '',
        period: periodEl ? periodEl.textContent.trim() : '',
        ctaHref: ctaEl ? ctaEl.getAttribute('href') : '#waitlist',
        ctaPlan: ctaEl ? ctaEl.getAttribute('data-select-plan') : '',
        rowsHtml: ''
      });
    }

    table.querySelectorAll('tbody tr').forEach(function(row){
      if(row.classList.contains('group-row')){
        const groupLabel = row.textContent.trim();
        plans.forEach(function(p){
          p.rowsHtml += '<p class="card-group">' + groupLabel + '</p>';
        });
        return;
      }
      const cells = row.querySelectorAll('td');
      const label = cells[0] ? cells[0].textContent.trim() : '';
      plans.forEach(function(p, idx){
        const cell = cells[idx + 1];
        let valueHtml = '';
        if(cell){
          if(cell.querySelector('.check')){
            valueHtml = '<span class="check">✓</span>';
          } else if(cell.querySelector('.dash')){
            valueHtml = '<span class="dash">—</span>';
          } else {
            valueHtml = cell.textContent.trim();
          }
        }
        p.rowsHtml += '<div class="card-row"><span class="card-label">' + label + '</span><span class="card-value">' + valueHtml + '</span></div>';
      });
    });

    container.innerHTML = plans.map(function(p){
      return (
        '<article class="price-card' + (p.featured ? ' featured' : '') + '">' +
          (p.featured && p.badge ? '<span class="card-badge">' + p.badge + '</span>' : '') +
          '<div class="card-head">' +
            '<span class="card-name">' + p.name + '</span>' +
            '<span><span class="card-price">' + p.price + '</span> <span class="card-period">' + p.period + '</span></span>' +
          '</div>' +
          p.rowsHtml +
          '<a href="' + p.ctaHref + '" class="card-cta" data-select-plan="' + p.ctaPlan + '">Reserve ' + p.name + '</a>' +
        '</article>'
      );
    }).join('');
  }

  buildPriceCards();

  // Delegated so it also catches the CTA buttons inside the
  // dynamically-generated mobile cards, not just the static table ones.
  document.addEventListener('click', function(e){
    const btn = e.target.closest('[data-select-plan]');
    if(!btn) return;
    planSelect.value = btn.getAttribute('data-select-plan');
  });

  form.addEventListener('submit', async function(e){
    e.preventDefault();
    errorEl.textContent = '';

    const name = document.getElementById('wl-name').value.trim();
    const email = document.getElementById('wl-email').value.trim();
    const business = document.getElementById('wl-business').value.trim();
    const plan = planSelect.value;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if(!name){
      errorEl.textContent = 'Please enter your name.';
      return;
    }
    if(!emailPattern.test(email)){
      errorEl.textContent = 'That email doesn\'t look quite right — double check it.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Joining…';

    const entries = await loadEntries();
    const existing = entries.find(function(entry){
      return entry.email.toLowerCase() === email.toLowerCase();
    });

    if(existing){
      form.hidden = true;
      successEl.hidden = false;
      successNumEl.textContent = '#' + pad(existing.ticket);
      dupeNoteEl.style.display = 'block';
      return;
    }

    const ticketNumber = entries.length + 1;
    entries.push({
      name: name,
      email: email,
      business: business,
      plan: plan,
      ticket: ticketNumber,
      ts: Date.now()
    });

    const saved = await saveEntries(entries);

    if(!saved){
      submitBtn.disabled = false;
      submitBtn.textContent = 'Join the waitlist';
      errorEl.textContent = 'Something went wrong — please try again.';
      return;
    }

    form.hidden = true;
    successEl.hidden = false;
    successNumEl.textContent = '#' + pad(ticketNumber);
    dupeNoteEl.style.display = 'none';
  });

  init();
