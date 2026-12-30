(() => {
  const form = document.getElementById('prayerRequestForm');
  if (!form) return;
  const STORAGE_KEY = 'hfm-prayer-requests-v1';
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const request = String(data.get('request') || '').trim();
    if (!request) {
      form.elements.request.focus();
      form.elements.request.setCustomValidity('Please write your prayer request.');
      form.reportValidity();
      form.elements.request.addEventListener('input', () => form.elements.request.setCustomValidity(''), {once:true});
      return;
    }
    if (data.get('postRequest') === 'on') {
      let saved = [];
      try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch (_) {}
      if (!Array.isArray(saved)) saved = [];
      saved.push({
        id: `pr-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
        name: String(data.get('name') || '').trim(),
        city: String(data.get('city') || '').trim(),
        country: String(data.get('country') || '').trim(),
        request,
        postRequest: true,
        mentionName: data.get('mentionName') === 'on',
        createdAt: new Date().toISOString(),
        likedBy: [],
        comments: []
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      alert('Thank you. Your request has been added to the prayer list on this device.');
      form.reset();
    } else {
      alert('Thank you for sharing your prayer request. To display it on the public list, please select the option to post your request.');
    }
  });
})();
