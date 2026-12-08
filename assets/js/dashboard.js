document.addEventListener('DOMContentLoaded', async () => {
  const list = document.getElementById('course-progress-list');
  if (!list) return;

  try {
    const stats = await DevStartProgress.totals();
    document.getElementById('stat-lessons').textContent = stats.done;
    document.getElementById('stat-quizzes').textContent = stats.quizzes;
    document.getElementById('stat-score').textContent =
      stats.average === null ? '—' : `${stats.average}%`;
    document.getElementById('stat-progress').textContent = `${stats.percent}%`;

    list.innerHTML = stats.catalog.courses
      .map((c) => {
        const complete = DevStartProgress.completed(c.id).length;
        const p = Math.round(Math.min(complete, c.lessons) / c.lessons * 100);
        return `<div class="progress-row"><div class="progress-row-head"><span class="progress-row-title"><i class="fa-brands ${c.icon}" style="color:${c.color}"></i>${c.short}</span><span class="progress-percent">${p}%</span></div><div class="progress-line"><span style="width:${p}%;background:linear-gradient(90deg,${c.color},#a98af2)"></span></div><div class="progress-sub">${complete} of ${c.lessons} lessons completed</div></div>`;
      })
      .join('');

    let latest = null;
    for (const c of stats.catalog.courses) {
      const done = DevStartProgress.completed(c.id);
      if (done.length) {
        const candidate = Math.max(...done);
        if (!latest || candidate > latest.id) {
          latest = { course: c.id, id: candidate };
        }
      }
    }

    if (latest) {
      const lessons = await DevStart.lessons(latest.course);
      const next =
        lessons.find((l) => l.id === latest.id + 1) || lessons[latest.id - 1];
      const target = latest.id < lessons.length ? latest.id + 1 : latest.id;
      document.getElementById('next-lesson-link').href =
        `lesson.html?course=${latest.course}&id=${target}`;
      document.getElementById('continue-learning').href =
        `lesson.html?course=${latest.course}&id=${target}`;
      document.getElementById('continue-learning').innerHTML =
        `Continue ${next?.title || 'learning'} <i class="fa-solid fa-arrow-right"></i>`;
    }
  } catch {
    list.innerHTML =
      '<p class="muted">Progress data could not load. Open DevStart through a local static server; see README.md.</p>';
  }
});
