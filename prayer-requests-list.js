(() => {
  const STORAGE_KEY = 'hfm-prayer-requests-v1';
  const cards = document.getElementById('prayerCards');
  const emptyState = document.getElementById('prayerEmptyState');
  const countLabel = document.getElementById('prayerCount');
  const template = document.getElementById('prayerCardTemplate');

  const readRequests = () => {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(value) ? value : [];
    } catch (_) { return []; }
  };
  const saveRequests = (items) => localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  const safeText = (value, fallback = '') => typeof value === 'string' && value.trim() ? value.trim() : fallback;

  function render() {
    const requests = readRequests().filter(item => item && item.request && item.postRequest);
    cards.replaceChildren();
    emptyState.hidden = requests.length > 0;
    countLabel.textContent = `${requests.length} ${requests.length === 1 ? 'prayer request' : 'prayer requests'}`;

    requests.slice().reverse().forEach(item => {
      const fragment = template.content.cloneNode(true);
      const card = fragment.querySelector('.prayer-card');
      const author = item.mentionName ? safeText(item.name, 'A friend') : 'A friend';
      const location = [safeText(item.city), safeText(item.country)].filter(Boolean).join(', ');
      fragment.querySelector('.prayer-author').textContent = author;
      fragment.querySelector('.prayer-location').textContent = location || 'Shared with this community';
      fragment.querySelector('.prayer-message').textContent = safeText(item.request);
      const date = new Date(item.createdAt || Date.now());
      const time = fragment.querySelector('.prayer-date');
      time.dateTime = date.toISOString();
      time.textContent = date.toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'});

      const liked = Array.isArray(item.likedBy) && item.likedBy.includes('this-browser');
      const likeButton = fragment.querySelector('.prayer-like-button');
      likeButton.setAttribute('aria-pressed', String(liked));
      likeButton.querySelector('span:first-child').textContent = liked ? '♥' : '♡';
      likeButton.querySelector('.like-label').textContent = liked ? 'Liked' : 'Like';
      likeButton.querySelector('.like-count').textContent = String(Array.isArray(item.likedBy) ? item.likedBy.length : 0);

      const comments = Array.isArray(item.comments) ? item.comments : [];
      fragment.querySelector('.comment-count').textContent = String(comments.length);
      const commentList = fragment.querySelector('.prayer-comment-list');
      comments.forEach(comment => {
        const line = document.createElement('div');
        line.className = 'prayer-comment';
        const name = document.createElement('strong');
        name.textContent = safeText(comment.name, 'A friend');
        const body = document.createElement('p');
        body.textContent = safeText(comment.text);
        line.append(name, body);
        commentList.append(line);
      });

      likeButton.addEventListener('click', () => {
        const all = readRequests();
        const target = all.find(entry => entry.id === item.id);
        if (!target) return;
        target.likedBy = Array.isArray(target.likedBy) ? target.likedBy : [];
        const index = target.likedBy.indexOf('this-browser');
        if (index >= 0) target.likedBy.splice(index, 1);
        else target.likedBy.push('this-browser');
        saveRequests(all); render();
      });

      const toggle = fragment.querySelector('.prayer-comment-toggle');
      const commentPanel = fragment.querySelector('.prayer-comments');
      toggle.addEventListener('click', () => {
        const open = commentPanel.hidden;
        commentPanel.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
      });

      fragment.querySelector('.prayer-comment-form').addEventListener('submit', event => {
        event.preventDefault();
        const form = event.currentTarget;
        const text = safeText(form.elements.comment.value);
        if (!text) return;
        const all = readRequests();
        const target = all.find(entry => entry.id === item.id);
        if (!target) return;
        target.comments = Array.isArray(target.comments) ? target.comments : [];
        target.comments.push({name:safeText(form.elements.commenter.value, 'A friend'), text, createdAt:new Date().toISOString()});
        saveRequests(all); render();
        const updated = [...cards.querySelectorAll('.prayer-card')].find(el => el.querySelector('.prayer-message')?.textContent === item.request);
        if (updated) { const btn = updated.querySelector('.prayer-comment-toggle'); btn.click(); }
      });
      cards.append(fragment);
    });
  }

  render();
  window.addEventListener('storage', event => { if (event.key === STORAGE_KEY) render(); });
})();
