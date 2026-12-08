document.addEventListener('DOMContentLoaded', async () => {
  const content = document.getElementById('lesson-content');
  if (!content) return;

  const params = new URLSearchParams(location.search);
  let course = params.get('course') || 'html';
  let id = Number(params.get('id')) || 1;

  try {
    const catalog = await DevStart.courses();
    let meta = catalog.courses.find((c) => c.id === course);
    if (!meta) {
      course = 'html';
      meta = catalog.courses[0];
    }

    const lessons = await DevStart.lessons(course);
    id = Math.min(Math.max(id, 1), lessons.length);
    const current = lessons.find((l) => l.id === id);
    const notesHref = `assets/${meta.notesFile}`;

    document.title = `${current.title} — DevStart`;
    document.getElementById('lesson-course-name').textContent = meta.short;
    document.getElementById('lesson-course-icon').innerHTML =
      `<i class="fa-brands ${meta.icon}" style="color:${meta.color}"></i>`;

    const sideNotes = document.getElementById('notes-link-side');
    sideNotes.href = notesHref;
    sideNotes.download = '';
    sideNotes.innerHTML = `<i class="fa-solid fa-file-arrow-down"></i> ${meta.notesLabel}`;

    const done = DevStartProgress.completed(course);
    document.getElementById('lesson-nav').innerHTML = lessons
      .map(
        (l) =>
          `<a class="${l.id === id ? 'active' : ''} ${done.includes(l.id) ? 'done' : ''}" href="lesson.html?course=${course}&id=${l.id}"><span class="lesson-dot">${done.includes(l.id) ? '<i class="fa-solid fa-check"></i>' : l.id}</span>${DevStart.escape(l.title)}</a>`,
      )
      .join('');

    content.innerHTML = `<div class="lesson-kicker"><i class="fa-solid fa-sparkles"></i> ${meta.short.toUpperCase()} · LESSON ${String(id).padStart(2, '0')}</div><h1>${DevStart.escape(current.title)}</h1><p class="lesson-intro">${DevStart.escape(current.content)}</p><section class="lesson-section"><h2>Let's see it in action</h2><p>Read through the example and notice what each line is doing.</p><pre class="code-block"><button class="code-copy" type="button"><i class="fa-regular fa-copy"></i> Copy</button><code>${DevStart.escape(current.example)}</code></pre></section><section class="lesson-section"><h2>Try it yourself</h2><div class="practice-card"><i class="fa-solid fa-lightbulb"></i><p>${DevStart.escape(current.practice)}</p></div></section>${current.viva ? `<section class="lesson-section viva-section"><h2><i class="fa-solid fa-comment-dots"></i> Viva check</h2><div class="viva-card"><strong>Try answering out loud</strong><p>${DevStart.escape(current.viva)}</p></div></section>` : ''}<div class="lesson-actions"><a class="btn btn-outline" href="${notesHref}" download><i class="fa-solid fa-file-arrow-down"></i> ${meta.notesLabel}</a><button class="btn lesson-complete" type="button" id="mark-complete"><i class="fa-solid fa-check"></i> ${done.includes(id) ? 'Completed' : 'Mark as complete'}</button>${id < lessons.length ? `<a class="btn btn-primary lesson-nav-next" href="lesson.html?course=${course}&id=${id + 1}">Next lesson <i class="fa-solid fa-arrow-right"></i></a>` : `<a class="btn btn-primary lesson-nav-next" href="quiz.html?course=${course}">Take the ${meta.short} quiz <i class="fa-solid fa-arrow-right"></i></a>`}</div>`;

    document.querySelector('.code-copy').addEventListener('click', async (e) => {
      try {
        await navigator.clipboard.writeText(current.example);
        e.currentTarget.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
      } catch {
        e.currentTarget.innerHTML =
          '<i class="fa-solid fa-triangle-exclamation"></i> Copy unavailable';
      }
    });

    document.getElementById('mark-complete').addEventListener('click', (e) => {
      DevStartProgress.mark(course, id);
      e.currentTarget.innerHTML = '<i class="fa-solid fa-check"></i> Completed';
      e.currentTarget.disabled = true;
      document
        .querySelector(`.lesson-nav a[href="lesson.html?course=${course}&id=${id}"]`)
        ?.classList.add('done');
    });
  } catch {
    content.innerHTML =
      '<p class="loading-state">Lesson data could not load. Open DevStart through a local static server; see README.md.</p>';
  }
});
