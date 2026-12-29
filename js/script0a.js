// ================= 1. 两张图片自动轮播 =================
let currentIndex = 0;
const track = document.getElementById('carouselTrack');
const dots = document.querySelectorAll('.dot');

function goToSlide(index) {
  currentIndex = index;
  track.style.transform = `translateX(-${currentIndex * 50}%)`;
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === currentIndex);
  });
}

// 每 4 秒自动切换一次
setInterval(() => {
  const nextIndex = (currentIndex + 1) % 2;
  goToSlide(nextIndex);
}, 4000);


// ================= 2. 留言滚动与提交 =================
// 初始默认祝福语（防止页面刚打开时为空）
const defaultWishes = [
  { name: "北京网友", text: "祝大家新年吉祥，万事顺遂！" },
  { name: "匿名访客", text: "愿新的一年平安喜乐，所求皆如愿！" },
  { name: "南京网友", text: "祝新岁常欢愉，艺术常青，阖家幸福！" },
  { name: "匿名访客", text: "辞旧迎新，愿2027一切美好如约而至！" }
];

// 从浏览器本地读取已保存的留言，没有则用默认留言
let wishes = JSON.parse(localStorage.getItem('newYearWishes')) || defaultWishes;

const marqueeTrack = document.getElementById('marqueeTrack');
const wishForm = document.getElementById('wishForm');
const userNameInput = document.getElementById('userName');
const isAnonymousCheckbox = document.getElementById('isAnonymous');
const wishContentInput = document.getElementById('wishContent');

// 勾选“匿名发送”时自动禁用署名输入框
isAnonymousCheckbox.addEventListener('change', () => {
  if (isAnonymousCheckbox.checked) {
    userNameInput.disabled = true;
    userNameInput.value = '';
  } else {
    userNameInput.disabled = false;
  }
});

// 渲染无缝滚动留言列表
function renderWishes() {
  // 复制一份列表拼接在后面，实现 CSS 无缝首尾相接滚动
  const loopList = [...wishes, ...wishes];
  marqueeTrack.innerHTML = loopList.map(item => `
    <div class="wish-card">
      <div class="wish-text">“${escapeHTML(item.text)}”</div>
      <div class="wish-author">—— ${escapeHTML(item.name)}</div>
    </div>
  `).join('');
}

// 防止用户输入特殊 HTML 字符导致页面错乱
function escapeHTML(str) {
  return str.replace(/[&<>"']/g, match => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[match]));
}

// 提交新留言
wishForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = wishContentInput.value.trim();
  if (!text) return;

  const name = isAnonymousCheckbox.checked || !userNameInput.value.trim()
    ? "匿名访客"
    : userNameInput.value.trim();

  // 把最新留言插到最前面
  wishes.unshift({ name, text });
  localStorage.setItem('newYearWishes', JSON.stringify(wishes));

  renderWishes();
  wishContentInput.value = '';
  alert('祝福已成功送上滚动墙！');
});

// 页面加载时初始化渲染
renderWishes();
