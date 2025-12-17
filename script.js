let quizData = [];
let studentName = '';
let allResults = [];

document.getElementById('adminBtn').onclick = () => {
  document.getElementById('roleSelection').classList.add('hidden');
  document.getElementById('adminLogin').classList.remove('hidden');
};

document.getElementById('studentBtn').onclick = () => {
  document.getElementById('roleSelection').classList.add('hidden');
  document.getElementById('studentLogin').classList.remove('hidden');
};

document.getElementById('adminLoginBtn').onclick = () => {
  const user = document.getElementById('adminUser').value.trim();
  const pass = document.getElementById('adminPass').value.trim();
  const status = document.getElementById('adminLoginStatus');

  if (user === 'Aaryan' && pass === 'Viratkohli18') {
    document.getElementById('adminLogin').classList.add('hidden');
    document.getElementById('adminArea').classList.remove('hidden');
  } else {
    status.textContent = 'Invalid admin credentials.';
  }
};

document.getElementById('studentLoginBtn').onclick = () => {
  const user = document.getElementById('studentUser').value.trim();
  const pass = document.getElementById('studentPass').value.trim();
  const confirm = document.getElementById('studentConfirm').value.trim();
  const status = document.getElementById('studentLoginStatus');

  if (!user || !pass || !confirm) {
    status.textContent = 'Fill in all fields.';
    return;
  }
  if (pass !== confirm) {
    status.textContent = 'Passwords do not match.';
    return;
  }

  studentName = user;
  document.getElementById('studentLogin').classList.add('hidden');
  document.getElementById('studentDisplay').textContent = studentName;
  document.getElementById('joinArea').classList.remove('hidden');
};

document.getElementById('processBtn').addEventListener('click', async () => {
  const file = document.getElementById('pptInput').files[0];
  if (!file) return alert("Please select a .pptx file");

  try {
    const zip = await JSZip.loadAsync(file);
    const slides = Object.keys(zip.files).filter(name => name.match(/ppt\/slides\/slide\d+\.xml/));
    quizData = [];

    for (let slide of slides) {
      const xmlText = await zip.files[slide].async("text");
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, "text/xml");
      const texts = [...xmlDoc.getElementsByTagName("a:t")].map(el => el.textContent.trim());
      const fullText = texts.join(' ');
      const sentences = fullText.split(/[.?!]\s+/);

      for (let sentence of sentences) {
        sentence = sentence.trim();
        if (!sentence || sentence.length < 10) continue;

        const match = sentence.match(/(.*) is (.*)/i);
        if (match && match[1] && match[2]) {
          const question = `What is ${match[1].trim()}?`;
          const answer = match[2].trim().replace(/[.?!]+$/, '');
          quizData.push({ question, answer });
        }
      }
    }

    if (quizData.length === 0) {
      document.getElementById('adminStatus').innerText = "No questions generated. Try using sentences like 'X is Y'.";
    } else {
      document.getElementById('adminStatus').innerText = `Quiz ready with ${quizData.length} questions. Students can now start.`;
    }

  } catch (err) {
    console.error("Error reading pptx:", err);
    document.getElementById('adminStatus').innerText = "Failed to read PPTX file.";
  }
});

document.getElementById('startQuizBtn').onclick = () => {
  if (quizData.length === 0) return alert("Quiz hasn't started yet.");

  document.getElementById('joinArea').classList.add('hidden');
  const form = document.getElementById('quizForm');
  form.innerHTML = '';

  quizData.forEach((q, i) => {
    const div = document.createElement('div');
    div.classList.add('question');
    div.innerHTML = `<p>${i + 1}. ${q.question}</p><input type="text" id="q${i}" />`;
    form.appendChild(div);
  });

  document.getElementById('quizArea').classList.remove('hidden');
};

document.getElementById('submitBtn').onclick = () => {
  const answers = quizData.map((_, i) => {
    const input = document.getElementById(`q${i}`);
    return input.value.trim();
  });

  let score = 0;
  answers.forEach((ans, i) => {
    if (ans.toLowerCase() === quizData[i].answer.toLowerCase()) {
      score++;
    }
  });

  allResults.push({ name: studentName, score });
  showResults();
};

function showResults() {
  document.getElementById('quizArea').classList.add('hidden');
  const ul = document.getElementById('resultsList');
  ul.innerHTML = '';
  allResults.forEach(r => {
    const li = document.createElement('li');
    li.textContent = `${r.name}: ${r.score}/${quizData.length}`;
    ul.appendChild(li);
  });
  document.getElementById('resultArea').classList.remove('hidden');
}

// === BACKGROUND PARTICLES ===
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let mouse = { x: null, y: null };
let particlesArray = [];
const colors = ['#0ff', '#0f0', '#00aaff'];

window.addEventListener('mousemove', e => {
  mouse.x = e.x;
  mouse.y = e.y;
});

window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

class Particle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2 + 1;
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.weight = Math.random() * 1 + 1;
    this.directionX = Math.random() * 2 - 1;
  }

  update() {
    this.y += this.weight;
    this.x += this.directionX;

    if (this.y > canvas.height) {
      this.y = 0;
      this.x = Math.random() * canvas.width;
      this.weight = Math.random() * 1 + 1;
    }

    const dx = mouse.x - this.x;
    const dy = mouse.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < 100) {
      this.x -= dx / 10;
      this.y -= dy / 10;
    }
  }

  draw() {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function initParticles() {
  particlesArray = [];
  for (let i = 0; i < 100; i++) {
    particlesArray.push(new Particle());
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particlesArray.forEach(p => {
    p.update();
    p.draw();
  });
  requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();
