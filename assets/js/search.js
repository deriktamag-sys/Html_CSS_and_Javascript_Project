document.addEventListener('DOMContentLoaded', async () => {
    const input = document.getElementById('course-search');
    if (!input) return;

    const control = document.querySelector('.search-control');
    const suggestions = document.getElementById('search-suggestions');
    const results = document.getElementById('search-results');
    const count = document.getElementById('course-count');
    let courses = [];
    let lessons = [];
    let activeOptions = [];
    let activeIndex = -1;

    const closeSuggestions = () => {
        suggestions.hidden = true;
        input.setAttribute('aria-expanded', 'false');
        input.removeAttribute('aria-activedescendant');
        activeOptions = [];
        activeIndex = -1;
    };

    const goToOption = option => {
        if (!option) return;
        const url = option.type === 'course'
            ? `lesson.html?course=${option.course.id}`
            : `lesson.html?course=${option.course.id}&id=${option.lesson.id}`;
        location.href = url;
    };

    const buildOptions = query => {
        const courseMatches = courses
            .filter(course => `${course.name} ${course.short}`.toLowerCase().includes(query))
            .map(course => ({ type: 'course', course }));

        const lessonMatches = lessons
            .filter(item => `${item.lesson.title} ${item.course.short} ${item.course.name} ${item.lesson.content}`
                .toLowerCase().includes(query))
            .sort((left, right) => {
                const leftStarts = left.lesson.title.toLowerCase().startsWith(query) ? 0 : 1;
                const rightStarts = right.lesson.title.toLowerCase().startsWith(query) ? 0 : 1;
                return leftStarts - rightStarts;
            })
            .slice(0, 6)
            .map(item => ({ type: 'lesson', ...item }));

        return { courseMatches, lessonMatches };
    };

    const makeOption = (option, index) => {
        const isCourse = option.type === 'course';
        const title = isCourse ? option.course.name : option.lesson.title;
        const detail = isCourse
            ? `${option.course.lessons} lessons · ${option.course.quizQuestions}-question quiz`
            : `${option.course.short} lesson ${option.lesson.id}`;
        const icon = isCourse ? option.course.icon : 'fa-book-open';
        const iconPrefix = isCourse ? 'fa-brands' : 'fa-solid';

        return `
            <button
                id="search-option-${index}"
                class="suggestion-option"
                type="button"
                role="option"
                aria-selected="false"
                data-option-index="${index}"
            >
                <i class="${iconPrefix} ${icon}" aria-hidden="true"></i>
                <span><strong>${DevStart.escape(title)}</strong><small>${DevStart.escape(detail)}</small></span>
            </button>
        `;
    };

    const renderSearch = () => {
        const query = input.value.trim().toLowerCase();
        if (!query) {
            closeSuggestions();
            results.hidden = true;
            if (courses.length) count.textContent = `${courses.length} courses · 40 quiz questions`;
            return;
        }

        const { courseMatches, lessonMatches } = buildOptions(query);
        activeOptions = [...courseMatches, ...lessonMatches];
        activeIndex = -1;
        if (activeOptions.length) {
            let markup = '';
            if (courseMatches.length) {
                markup += `<div class="suggestion-heading">Courses</div>${courseMatches.map((item, index) => makeOption(item, index)).join('')}`;
            }
            if (lessonMatches.length) {
                const offset = courseMatches.length;
                markup += `<div class="suggestion-heading">Lessons</div>${lessonMatches.map((item, index) => makeOption(item, offset + index)).join('')}`;
            }
            suggestions.innerHTML = markup;
        } else {
            suggestions.innerHTML = '<p class="suggestion-empty">No matching courses or lessons. Try another word.</p>';
        }
        suggestions.hidden = false;
        input.setAttribute('aria-expanded', 'true');

        const matchingLessons = lessons.filter(item =>
            `${item.lesson.title} ${item.lesson.content} ${item.lesson.practice} ${item.course.name}`
                .toLowerCase().includes(query)
        );
        count.textContent = `${matchingLessons.length} matching lessons`;
        results.hidden = false;
        results.innerHTML = matchingLessons.length
            ? `<h3>Lesson results</h3>${matchingLessons.slice(0, 20).map(item => `
                <a class="search-hit" href="lesson.html?course=${item.course.id}&id=${item.lesson.id}">
                    <span><strong>${DevStart.escape(item.lesson.title)}</strong><br><span class="search-course">${DevStart.escape(item.course.short)} · Lesson ${item.lesson.id}</span></span>
                    <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </a>
            `).join('')}`
            : '<p class="muted">No lesson details matched. Try a course name.</p>';

        suggestions.querySelectorAll('[data-option-index]').forEach(button => {
            button.addEventListener('click', () => goToOption(activeOptions[Number(button.dataset.optionIndex)]));
        });
    };

    const updateActiveOption = nextIndex => {
        if (!activeOptions.length) return;
        activeIndex = (nextIndex + activeOptions.length) % activeOptions.length;
        suggestions.querySelectorAll('[data-option-index]').forEach(button => {
            const active = Number(button.dataset.optionIndex) === activeIndex;
            button.classList.toggle('active', active);
            button.setAttribute('aria-selected', String(active));
        });
        input.setAttribute('aria-activedescendant', `search-option-${activeIndex}`);
    };

    input.addEventListener('input', renderSearch);
    input.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown' && !suggestions.hidden) {
            event.preventDefault();
            updateActiveOption(activeIndex + 1);
        } else if (event.key === 'ArrowUp' && !suggestions.hidden) {
            event.preventDefault();
            updateActiveOption(activeIndex < 0 ? activeOptions.length - 1 : activeIndex - 1);
        } else if (event.key === 'Enter' && !suggestions.hidden && activeOptions.length) {
            event.preventDefault();
            goToOption(activeOptions[activeIndex < 0 ? 0 : activeIndex]);
        } else if (event.key === 'Escape') {
            closeSuggestions();
        }
    });
    input.addEventListener('focus', () => {
        if (input.value.trim()) renderSearch();
    });
    document.addEventListener('click', event => {
        if (!control.contains(event.target)) closeSuggestions();
    });
    document.addEventListener('keydown', event => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            input.focus();
        }
    });

    try {
        const response = await DevStart.courses();
        courses = response.courses;
        const lessonSets = await Promise.all(courses.map(async course => ({
            course,
            lessons: await DevStart.lessons(course.id)
        })));
        lessons = lessonSets.flatMap(set => set.lessons.map(lesson => ({ lesson, course: set.course })));
        if (input.value.trim()) renderSearch();
    } catch {
        suggestions.innerHTML = '<p class="suggestion-empty">Search data could not load. Start DevStart through a local static server.</p>';
    }
});


