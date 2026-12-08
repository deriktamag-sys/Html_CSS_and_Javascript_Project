(() => {
    const currentPage = location.pathname.split('/').pop() || 'index.html';
    const signedInEmail = sessionStorage.getItem('devstart-session-email');
    const links = [
        ['index.html', 'Home'],
        ['courses.html', 'Courses'],
        ['dashboard.html', 'Dashboard'],
        ['quiz.html', 'Quizzes'],
        ['account.html', signedInEmail ? 'My account' : 'Sign in']
    ];

    const nav = document.getElementById('site-nav');
    if (nav) {
        nav.className = 'site-header';
        nav.innerHTML = `
            <div class="nav-wrap">
                <a class="brand" href="index.html" aria-label="DevStart home">
                    <span class="brand-mark"><i class="fa-solid fa-code" aria-hidden="true"></i></span>
                    <span>DEVSTART</span>
                </a>
                <button class="mobile-menu" type="button" aria-label="Open navigation" aria-expanded="false">
                    <i class="fa-solid fa-bars" aria-hidden="true"></i>
                </button>
                <ul class="nav-links">
                    ${links.map(([href, label]) => `
                        <li><a class="${currentPage === href ? 'active' : ''}" href="${href}">${label}</a></li>
                    `).join('')}
                </ul>
                <div class="nav-actions">
                    <button class="theme-toggle" type="button" aria-label="Switch to dark mode">
                        <i class="fa-solid fa-moon" aria-hidden="true"></i>
                    </button>
                    ${signedInEmail ? `
                        <span class="signed-in-label">${DevStartSafeEmail(signedInEmail)}</span>
                        <button class="signout-button" type="button">Sign out</button>
                    ` : `
                        <a class="btn btn-primary nav-cta" href="courses.html">
                            Start learning <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                        </a>
                    `}
                </div>
            </div>
        `;
    }

    document.querySelector('.mobile-menu')?.addEventListener('click', event => {
        const list = document.querySelector('.nav-links');
        const isOpen = list.classList.toggle('open');
        event.currentTarget.setAttribute('aria-expanded', String(isOpen));
        event.currentTarget.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'
            : '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    });

    document.querySelector('.signout-button')?.addEventListener('click', () => {
        sessionStorage.removeItem('devstart-session-email');
        location.href = 'index.html';
    });

    const footer = document.getElementById('site-footer');
    if (footer) {
        footer.className = 'site-footer';
        footer.innerHTML = `
            <div class="footer-wrap">
                <a class="brand" href="index.html">
                    <span class="brand-mark"><i class="fa-solid fa-code" aria-hidden="true"></i></span>
                    <span>DEVSTART</span>
                </a>
                <span>Small steps. Real progress. Made for the curious.</span>
                <div class="footer-links">
                    <a href="courses.html">Courses</a>
                    <a href="quiz.html">Quizzes</a>
                    <a href="dashboard.html">Dashboard</a>
                    <a href="account.html">Account</a>
                </div>
                <span>© ${new Date().getFullYear()} DevStart</span>
            </div>
        `;
    }

    window.DevStart = {
        courses: async () => (await fetch('data/courses.json')).json(),
        lessons: async course => (await fetch(`data/${course}-lessons.json`)).json(),
        quizzes: async () => (await fetch('data/quizzes.json')).json(),
        icon: (name, color = '') => `
            <span class="course-mark" style="background:${color}18;color:${color}">
                <i class="fa-brands ${name}" aria-hidden="true"></i>
            </span>
        `,
        escape: value => String(value).replace(/[&<>"']/g, character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[character])
    };

    function DevStartSafeEmail(email) {
        return String(email).replace(/[&<>"']/g, character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[character]);
    }
})();
