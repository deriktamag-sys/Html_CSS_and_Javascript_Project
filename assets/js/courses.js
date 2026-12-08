document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('course-grid');
    if (!grid) return;

    try {
        const { courses } = await DevStart.courses();
        const progress = DevStartProgress.read();
        document.getElementById('course-count').textContent = `${courses.length} courses · 40 quiz questions`;

        grid.innerHTML = courses.map(course => {
            const completed = Math.min(
                course.lessons,
                (progress.lessons[course.id] || []).length
            );
            const percent = Math.round((completed / course.lessons) * 100);

            return `
                <article class="course-card">
                    <div class="course-card-main">
                        <div class="course-card-top">
                            ${DevStart.icon(course.icon, course.color)}
                            <div>
                                <h3>${DevStart.escape(course.name)}</h3>
                                <p class="course-card-description">${DevStart.escape(course.description)}</p>
                            </div>
                        </div>
                        <div class="course-meta">
                            <span><i class="fa-regular fa-circle-play" aria-hidden="true"></i>${course.lessons} lessons</span>
                            <span><i class="fa-regular fa-clock" aria-hidden="true"></i>${course.minutes} min</span>
                            <span><i class="fa-solid fa-circle-question" aria-hidden="true"></i>${course.quizQuestions}-question quiz</span>
                        </div>
                    </div>
                    <span class="level-pill">${DevStart.escape(course.level.toUpperCase())}</span>
                    <div class="course-card-bottom">
                        <span class="course-progress-mini"><strong>${percent}%</strong> complete</span>
                        <div class="course-actions">
                            <a class="btn btn-primary" href="lesson.html?course=${course.id}">
                                Start course <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                            </a>
                            <a class="btn quiz-link" href="quiz.html?course=${course.id}">
                                Take quiz <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                            </a>
                        </div>
                    </div>
                </article>
            `;
        }).join('');
    } catch {
        grid.innerHTML = '<p class="loading-state">Course data could not load. Open this project through a local static server; see README.md.</p>';
    }
});
