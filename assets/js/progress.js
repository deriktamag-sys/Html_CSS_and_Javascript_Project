(() => {
    const KEY = 'devstart-progress';

    const read = () => {
        try {
            const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
            return {
                lessons: saved.lessons && typeof saved.lessons === 'object' ? saved.lessons : {},
                quizzes: Array.isArray(saved.quizzes) ? saved.quizzes : []
            };
        } catch {
            return { lessons: {}, quizzes: [] };
        }
    };

    const write = data => localStorage.setItem(KEY, JSON.stringify(data));

    window.DevStartProgress = {
        read,
        completed: course => read().lessons[course] || [],
        isDone: (course, id) => read().lessons[course]?.includes(Number(id)) || false,
        mark: (course, id) => {
            const data = read();
            data.lessons[course] = [...new Set([...(data.lessons[course] || []), Number(id)])];
            write(data);
            return data.lessons[course];
        },
        saveQuiz: (score, course) => {
            const data = read();
            data.quizzes.push({
                score: Number(score),
                course,
                date: new Date().toISOString()
            });
            write(data);
            return data.quizzes;
        },
        totals: async () => {
            const [catalog, data] = await Promise.all([
                DevStart.courses(),
                Promise.resolve(read())
            ]);
            let totalLessons = 0;
            let completedLessons = 0;

            catalog.courses.forEach(course => {
                totalLessons += course.lessons;
                completedLessons += Math.min(course.lessons, (data.lessons[course.id] || []).length);
            });

            const scores = data.quizzes.map(quiz => Number(quiz.score)).filter(Number.isFinite);
            return {
                catalog,
                data,
                total: totalLessons,
                done: completedLessons,
                percent: totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0,
                quizzes: data.quizzes.length,
                average: scores.length
                    ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length)
                    : null
            };
        }
    };
})();
