// ================= 0. Supabase 云端数据库配置 =================
const SUPABASE_URL = 'https://ndrlwevvjttktsqenvep.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kcmx3ZXZ2anR0a3RzcWVudmVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1NTc3MjQsImV4cCI6MjExNDEzMzcyNH0.H2Si0IQZ0j3a0MtDOimksSIj9W7xYZsE0moT621nLoY';

let supabaseClient = null;
if (window.supabase) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} else {
  console.error('Supabase 工具库未加载，请检查 index.html 里的 script 链接！');
}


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

  // 修复：使用标准的 HTML 实体编号 &#39;，避免单引号冲突
  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, match => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[match]));
  }

  function renderCards(list) {
    if (!marqueeTrack || !list || list.length === 0) return;
    const loopList = [...list, ...list];
    marqueeTrack.innerHTML = loopList.map(item => `
      <div class="wish-card">
        <div class="wish-text">“${escapeHTML(item.text)}”</div>
        <div class="wish-author">—— ${escapeHTML(item.name)}</div>
      </div>
    `).join('');
  }

  // 先渲染本地兜底祝福，保证页面一打开就有文字滚动
  const fallbackWishes = [
    { name: "北京访客", text: "祝大家新年吉祥，万事顺遂！" },
    { name: "匿名访客", text: "愿新的一年平安喜乐，所求皆如愿！" },
    { name: "南京访客", text: "祝新岁常欢愉，艺术常青，阖家幸福！" }
  ];
  renderCards(fallbackWishes);

  // 从云端获取最新 50 条全网留言并覆盖展示
  async function loadWishes() {
    if (!supabaseClient) return;
    const { data, error } = await supabaseClient
      .from('wishes')
      .select('name, text')
      .order('created_at', { ascending: false })
      .limit(100); // 改为 100 条

    if (error) {
      console.error('读取云端留言失败:', error);
      return;
    }

    if (data && data.length > 0) {
      renderCards(data);
    }
  }




  
  // 提交新留言到云端
  if (wishForm) {
    wishForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = wishContentInput.value.trim();
      if (!text) return;

      if (!supabaseClient) {
        alert('数据库连接未初始化，请检查 index.html 中的 Supabase 脚本引入');
        return;
      }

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
        alert('发送失败：' + error.message);
        console.error('提交留言失败:', error);
        return;
      }

      wishContentInput.value = '';
      await loadWishes();
      alert('祝福已成功送上全网滚动墙！');
    });
  }

  // 打开页面时自动拉取全网留言
  loadWishes();
});
