// ================= 0. Supabase 云端数据库配置（已配置完成） =================
const SUPABASE_URL = 'https://ndrlwevvjttktsqenvep.supabase.co/';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kcmx3ZXZ2anR0a3RzcWVudmVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1NTc3MjQsImV4cCI6MjExNDEzMzcyNH0.H2Si0IQZ0j3a0MtDOimksSIj9W7xYZsE0moT621nLoY';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener('DOMContentLoaded', () => {
  // ================= 1. 两张图片自动轮播 =================
  let currentIndex = 0;
  const track = document.getElementById('carouselTrack');
  const dots = document.querySelectorAll('.dot');

  window.goToSlide = function(index) {
    if (!track) return;
    currentIndex = index;
    track.style.transform = `translateX(-${currentIndex * 50}%)`;
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  };

  setInterval(() => {
    const nextIndex = (currentIndex + 1) % 2;
    window.goToSlide(nextIndex);
  }, 4000);

  // ================= 2. 云端留言读取与提交 =================
  const marqueeTrack = document.getElementById('marqueeTrack');
  const wishForm = document.getElementById('wishForm');
  const userNameInput = document.getElementById('userName');
  const isAnonymousCheckbox = document.getElementById('isAnonymous');
  const wishContentInput = document.getElementById('wishContent');
  const submitBtn = wishForm ? wishForm.querySelector('.submit-btn') : null;

  if (isAnonymousCheckbox && userNameInput) {
    isAnonymousCheckbox.addEventListener('change', () => {
      if (isAnonymousCheckbox.checked) {
        userNameInput.disabled = true;
        userNameInput.value = '';
      } else {
        userNameInput.disabled = false;
      }
    });
  }

  function escapeHTML(str) {
    return str.replace(/[&<>"']/g, match => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[match]));
  }

  // 从云端获取最新 50 条全网留言并滚动展示
  async function loadWishes() {
    if (!marqueeTrack) return;
    const { data, error } = await supabaseClient
      .from('wishes')
      .select('name, text')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('读取云端留言失败:', error);
      return;
    }

    if (data && data.length > 0) {
      const loopList = [...data, ...data];
      marqueeTrack.innerHTML = loopList.map(item => `
        <div class="wish-card">
          <div class="wish-text">“${escapeHTML(item.text)}”</div>
          <div class="wish-author">—— ${escapeHTML(item.name)}</div>
        </div>
      `).join('');
    }
  }

  // 提交新留言到云端
  if (wishForm) {
    wishForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = wishContentInput.value.trim();
      if (!text) return;

      const name = isAnonymousCheckbox.checked || !userNameInput.value.trim()
        ? "匿名访客"
        : userNameInput.value.trim();

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '正在发送祝福...';
      }

      const { error } = await supabaseClient
        .from('wishes')
        .insert([{ name, text }]);

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = '发送祝福并上墙';
      }

      if (error) {
        alert('发送失败，请检查网络或数据库表是否已创建');
        console.error('提交留言失败:', error);
        return;
      }

      wishContentInput.value = '';
      await loadWishes(); // 立即刷新滚动墙
      alert('祝福已成功送上全网滚动墙！');
    });
  }

  // 打开页面时自动拉取全网留言
  loadWishes();
});
