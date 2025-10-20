const greetingsData = [
  {
    label: 'Bạn gái',
    color: '#ff72b6',
    text: 'Chúc bạn luôn tự tin, rạng rỡ và tràn đầy năng lượng tích cực. Mỗi ngày đều là một hành trình tuyệt đẹp! 💐'
  },
  {
    label: 'Mẹ',
    color: '#6bdba6',
    text: 'Cảm ơn mẹ vì tất cả yêu thương và hi sinh. Chúc mẹ luôn mạnh khỏe, bình an và nụ cười thật tươi! 🌸'
  },
  {
    label: 'Bà',
    color: '#8cd1ff',
    text: 'Chúc bà thật nhiều sức khỏe, niềm vui và những ngày an nhiên bên con cháu. Yêu bà thật nhiều! 💗'
  },
  {
    label: 'Em gái',
    color: '#ffa94d',
    text: 'Chúc em gái học giỏi, xinh xắn và luôn được yêu thương. Cứ bay cao với ước mơ của mình nhé! ✨'
  },
];

function createGreetingCard({ label, color, text }) {
  const card = document.createElement('article');
  card.className = 'card';
  const tag = document.createElement('div');
  tag.className = 'tag';
  tag.innerHTML = `<span class="dot" style="background:${color}"></span>${label}`;

  const p = document.createElement('p');
  p.textContent = text;

  card.appendChild(tag);
  card.appendChild(p);
  return card;
}

function renderGreetings() {
  const grid = document.getElementById('greetings');
  grid.innerHTML = '';
  greetingsData.forEach((g) => grid.appendChild(createGreetingCard(g)));
}

function spawnHeart() {
  const heart = document.createElement('div');
  heart.className = 'heart';
  heart.textContent = '💖';
  heart.style.left = Math.random() * 100 + 'vw';
  heart.style.animationDuration = 3 + Math.random() * 2 + 's';
  heart.style.filter = `hue-rotate(${Math.floor(Math.random()*60)-30}deg)`;
  document.body.appendChild(heart);
  setTimeout(() => heart.remove(), 6000);
}

window.addEventListener('load', () => {
  renderGreetings();
  // gentle confetti hearts
  const confettiTimer = setInterval(spawnHeart, 800);
  // stop after ~25 seconds
  setTimeout(() => clearInterval(confettiTimer), 25000);
});
