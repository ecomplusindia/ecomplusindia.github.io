document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('projects-grid');
  const statusEl = document.getElementById('projects-status');
  const searchInput = document.getElementById('project-filter');
  const searchForm = document.getElementById('project-search-form');
  if (!grid || !statusEl) return;

  let allProjects = [];

  const renderProjects = (items) => {
    grid.textContent = '';
    if (!items.length) {
      statusEl.textContent = 'No matching public projects found.';
      return;
    }
    statusEl.textContent = `Showing ${items.length} public ${items.length === 1 ? 'initiative' : 'initiatives'}.`;

    const frag = document.createDocumentFragment();
    items.forEach((p) => {
      const card = document.createElement('article');
      card.className = 'card project-card';

      const meta = document.createElement('div');
      meta.className = 'project-meta';

      const idBadge = document.createElement('span');
      idBadge.className = 'badge badge-id';
      idBadge.textContent = p.id;

      const statusBadge = document.createElement('span');
      statusBadge.className = 'badge badge-status';
      statusBadge.textContent = p.status;

      meta.append(idBadge, statusBadge);

      const title = document.createElement('h3');
      title.className = 'card-title';
      title.textContent = p.name;

      const summary = document.createElement('p');
      summary.className = 'card-body';
      summary.textContent = p.summary;

      const tags = document.createElement('ul');
      tags.className = 'tag-list';
      tags.setAttribute('aria-label', `${p.name} tags`);
      (p.tags || []).slice(0, 4).forEach((t) => {
        const li = document.createElement('li');
        li.className = 'tag';
        li.textContent = t;
        tags.appendChild(li);
      });

      const footer = document.createElement('div');
      footer.className = 'project-footer';

      const repoLink = document.createElement('a');
      repoLink.className = 'link-inline';
      repoLink.href = p.url || `https://github.com/${p.repo}`;
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';
      repoLink.textContent = `Explore ${p.slug} ↗`;

      footer.appendChild(repoLink);
      card.append(meta, title, summary, tags, footer);
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  };

  fetch('./data/projects.json')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      allProjects = Array.isArray(data.projects) ? data.projects : [];
      renderProjects(allProjects);
    })
    .catch(() => {
      statusEl.textContent = 'Unable to load public project feed right now.';
    });

  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', (e) => e.preventDefault());
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        renderProjects(allProjects);
        return;
      }
      const filtered = allProjects.filter((p) => {
        const haystack = [p.id, p.slug, p.name, p.summary, ...(p.tags || [])]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
      renderProjects(filtered);
    });
  }
});
