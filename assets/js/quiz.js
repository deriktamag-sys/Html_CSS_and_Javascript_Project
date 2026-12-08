document.addEventListener('DOMContentLoaded', async () => {
    const list = document.getElementById('quiz-course-list');
    if (!list) return;

    const card = document.getElementById('quiz-card');
    const stage = document.getElementById('quiz-stage');
    const result = document.getElementById('quiz-result');
    const courseParam = new URLSearchParams(location.search).get('course');
    let courses = [];
    let quizSets = {};
    let selectedCourse = null;
    let questions = [];
    let currentIndex = 0;
    let selectedOption = null;
    let score = 0;

    const progressData = () => DevStartProgress.read().quizzes;

    const renderCourseCards = () => {
        const attempts = progressData();
        list.innerHTML = courses.map(course => {
            const courseAttempts = attempts.filter(attempt => attempt.course === course.id);
            const best = courseAttempts.length
                ? Math.max(...courseAttempts.map(attempt => attempt.score))
                : null;
            const selected = selectedCourse === course.id;

            return `
                <a class="quiz-course-card ${selected ? 'selected' : ''}" href="quiz.html?course=${course.id}" ${selected ? 'aria-current="page"' : ''}>
                    <span class="quiz-course-icon" style="background:${course.color}18;color:${course.color}">
                        <i class="fa-brands ${course.icon}" aria-hidden="true"></i>
                    </span>
                    <span class="quiz-course-copy">
                        <strong>${DevStart.escape(course.short)}</strong>
                        <small>${quizSets[course.id]?.length || 0} questions · ${courseAttempts.length} attempts${best === null ? '' : ` · best ${best}%`}</small>
                    </span>
                    <i class="fa-solid ${selected ? 'fa-circle-check' : 'fa-arrow-right'} quiz-course-arrow" aria-hidden="true"></i>
                </a>
            `;
        }).join('');
    };

    try {
        const [catalog, data] = await Promise.all([DevStart.courses(), DevStart.quizzes()]);
        courses = catalog.courses;
        quizSets = data;
        selectedCourse = courses.some(course => course.id === courseParam) ? courseParam : null;
        renderCourseCards();

        if (courseParam && !selectedCourse) {
            list.insertAdjacentHTML('beforebegin', '<p class="quiz-load-error">That course quiz was not found. Choose one of the courses below.</p>');
        }
        if (selectedCourse) {
            questions = quizSets[selectedCourse] || [];
            if (!questions.length) throw new Error('This course does not have quiz questions yet.');
            card.hidden = false;
            document.getElementById('quiz-course-name').textContent = `${courses.find(course => course.id === selectedCourse).short.toUpperCase()} QUICK CHECK`;
            document.title = `${courses.find(course => course.id === selectedCourse).short} quiz — DevStart`;
        }
    } catch {
        list.innerHTML = '<p class="quiz-load-error">Quiz data could not load. Open DevStart through a local static server; see README.md.</p>';
    }

    const title = document.getElementById('quiz-question');
    const options = document.getElementById('quiz-options');
    const label = document.getElementById('quiz-progress-label');
    const bar = document.getElementById('quiz-progress-bar');
    const next = document.getElementById('quiz-next');
    const feedback = document.getElementById('quiz-feedback');

    function startQuiz() {
        currentIndex = 0;
        selectedOption = null;
        score = 0;
        stage.hidden = false;
        result.hidden = true;
        renderQuestion();
    }

    function renderQuestion() {
        const question = questions[currentIndex];
        selectedOption = null;
        title.textContent = question.question;
        label.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
        bar.style.width = `${(currentIndex / questions.length) * 100}%`;
        feedback.textContent = '';
        next.disabled = true;
        next.innerHTML = currentIndex === questions.length - 1
            ? 'See my score <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>'
            : 'Next question <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';

        options.innerHTML = question.options.map((option, index) => `
            <button class="quiz-option" type="button" data-option="${index}">
                <span class="quiz-option-letter">${String.fromCharCode(65 + index)}</span>
                <span>${DevStart.escape(option)}</span>
            </button>
        `).join('');

        options.querySelectorAll('.quiz-option').forEach(button => {
            button.addEventListener('click', () => chooseOption(button, question));
        });
    }

    function chooseOption(button, question) {
        if (selectedOption !== null) return;
        selectedOption = Number(button.dataset.option);
        next.disabled = false;
        options.querySelectorAll('.quiz-option').forEach(option => {
            option.classList.toggle('selected', option === button);
        });

        const isCorrect = question.options[selectedOption] === question.answer;
        button.classList.add(isCorrect ? 'correct' : 'incorrect');
        if (isCorrect) {
            score += 1;
            feedback.textContent = `Correct. ${question.explanation || ''}`;
            feedback.className = 'feedback-correct';
        } else {
            feedback.textContent = `Not quite. Answer: ${question.answer}. ${question.explanation || ''}`;
            feedback.className = 'feedback-incorrect';
        }
    }

    function finishQuiz() {
        bar.style.width = '100%';
        label.textContent = 'Quiz complete';
        stage.hidden = true;
        const percent = Math.round((score / questions.length) * 100);
        DevStartProgress.saveQuiz(percent, selectedCourse);
        renderCourseCards();
        result.hidden = false;
        result.innerHTML = `
            <div class="result-icon"><i class="fa-solid ${percent >= 70 ? 'fa-star' : 'fa-seedling'}" aria-hidden="true"></i></div>
            <div class="result-score">${score}<span> / ${questions.length}</span></div>
            <h2>${percent === 100 ? 'Brilliant work!' : percent >= 70 ? 'You’re finding your rhythm.' : 'Every try helps you learn.'}</h2>
            <p>You got ${score} out of ${questions.length} questions right (${percent}%). Your score is saved on this device.</p>
            <div class="quiz-result-actions">
                <button id="restart-quiz" class="btn btn-primary" type="button"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i> Try again</button>
                <a class="btn btn-outline" href="quiz.html">Choose another quiz</a>
            </div>
        `;
        document.getElementById('restart-quiz').addEventListener('click', startQuiz);
    }

    next?.addEventListener('click', () => {
        if (selectedOption === null) return;
        if (currentIndex < questions.length - 1) {
            currentIndex += 1;
            renderQuestion();
        } else {
            finishQuiz();
        }
    });

    if (selectedCourse && questions.length) startQuiz();
});

