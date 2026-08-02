<script>
// ============================================================
const SUPABASE_URL = "PROJECT_URL";
const SUPABASE_ANON_KEY = "SUPABASE_ANON_PUBLIC_KEY";
// ============================================================

const isConfigured =
  SUPABASE_URL.indexOf('PASTE_YOUR') !== 0 &&
  SUPABASE_ANON_KEY.indexOf('PASTE_YOUR') !== 0;

if (!isConfigured) {
  document.getElementById('setupWarning').style.display = 'block';
}

const supabase = isConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const bodyInput = document.getElementById('bodyInput');
const charCount = document.getElementById('charCount');
bodyInput.addEventListener('input', () => {
  charCount.textContent = bodyInput.value.length + ' / 5000';
});

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatDate(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) +
    ' at ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

async function loadPosts() {
  const container = document.getElementById('postsContainer');
  if (!isConfigured) {
    container.innerHTML = '<div class="empty-msg">Connect Supabase to see posts here.</div>';
    return;
  }
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('name, title, body, created_at')
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (!data || data.length === 0) {
      container.innerHTML = '<div class="empty-msg">No posts yet. Be the first to write one.</div>';
      return;
    }

    container.innerHTML = data.map(p => `
      <div class="post">
        <div class="post-title">${escapeHtml(p.title)}</div>
        <div class="post-meta">By ${escapeHtml(p.name)} &middot; ${formatDate(p.created_at)}</div>
        <div class="post-body">${escapeHtml(p.body)}</div>
      </div>
    `).join('');
  } catch (e) {
    container.innerHTML = '<div class="empty-msg">Couldn\'t load posts. Please refresh the page.</div>';
  }
}

async function submitPost() {
  const nameInput = document.getElementById('nameInput');
  const titleInput = document.getElementById('titleInput');
  const statusMsg = document.getElementById('statusMsg');
  const submitBtn = document.getElementById('submitBtn');

  const name = nameInput.value.trim();
  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();

  statusMsg.className = 'status-msg';
  statusMsg.textContent = '';

  if (!name || !title || !body) {
    statusMsg.className = 'status-msg error';
    statusMsg.textContent = 'Please fill in your name, a title, and post content.';
    return;
  }

  if (!isConfigured) {
    statusMsg.className = 'status-msg error';
    statusMsg.textContent = 'This page is not connected to Supabase yet.';
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Publishing...';

  try {
    const { error } = await supabase
      .from('posts')
      .insert([{ name, title, body }]);

    if (error) throw error;

    nameInput.value = '';
    titleInput.value = '';
    bodyInput.value = '';
    charCount.textContent = '0 / 5000';

    statusMsg.className = 'status-msg success';
    statusMsg.textContent = 'Post published.';

    await loadPosts();
  } catch (e) {
    statusMsg.className = 'status-msg error';
    statusMsg.textContent = 'Something went wrong publishing your post. Please try again.';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Publish post';
  }
}

loadPosts();
</script>