(() => {
    const ACCOUNT_KEY = 'devstart-demo-accounts';
    const ITERATIONS = 310000;
    const $ = selector => document.querySelector(selector);
    const status = $('#auth-status');
    const signInForm = $('#signin-form');
    const registerForm = $('#register-form');
    if (!status || !signInForm || !registerForm) return;

    const readAccounts = () => {
        try {
            const accounts = JSON.parse(localStorage.getItem(ACCOUNT_KEY) || '[]');
            return Array.isArray(accounts) ? accounts : [];
        } catch {
            return [];
        }
    };

    const setStatus = (message, kind = 'error') => {
        status.textContent = message;
        status.classList.toggle('success', kind === 'success');
    };

    const switchMode = mode => {
        const isSignIn = mode === 'signin';
        $('#signin-panel').hidden = !isSignIn;
        $('#register-panel').hidden = isSignIn;
        $('#signin-tab').classList.toggle('active', isSignIn);
        $('#register-tab').classList.toggle('active', !isSignIn);
        $('#signin-tab').setAttribute('aria-selected', String(isSignIn));
        $('#register-tab').setAttribute('aria-selected', String(!isSignIn));
        setStatus('');
    };

    document.querySelectorAll('[data-mode]').forEach(button => {
        button.addEventListener('click', () => switchMode(button.dataset.mode));
    });
    document.querySelector('[data-open-register]')?.addEventListener('click', () => switchMode('register'));
    document.querySelector('[data-open-signin]')?.addEventListener('click', () => switchMode('signin'));

    document.querySelectorAll('[data-password-toggle]').forEach(button => {
        button.addEventListener('click', () => {
            const input = document.getElementById(button.dataset.passwordToggle);
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
            button.setAttribute('aria-pressed', String(show));
            button.innerHTML = show
                ? '<i class="fa-solid fa-eye-slash" aria-hidden="true"></i>'
                : '<i class="fa-regular fa-eye" aria-hidden="true"></i>';
        });
    });

    const passwordRules = password => ({
        length: password.length >= 8,
        letter: /[A-Za-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[^A-Za-z0-9]/.test(password)
    });

    const updatePasswordRules = () => {
        const password = $('#register-password').value;
        const rules = passwordRules(password);
        document.querySelectorAll('[data-rule]').forEach(item => {
            item.classList.toggle('valid', rules[item.dataset.rule]);
        });
    };
    $('#register-password').addEventListener('input', updatePasswordRules);

    const toBase64 = bytes => btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
    const fromBase64 = value => Uint8Array.from(atob(value), character => character.charCodeAt(0));
    const toHex = bytes => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');

    const hashPassword = async (password, salt) => {
        if (!window.crypto?.subtle) {
            throw new Error('Secure browser cryptography is unavailable. Open DevStart through localhost or HTTPS.');
        }
        const key = await crypto.subtle.importKey(
            'raw',
            new TextEncoder().encode(password),
            'PBKDF2',
            false,
            ['deriveBits']
        );
        return crypto.subtle.deriveBits(
            { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
            key,
            256
        );
    };

    const sameHash = (left, right) => {
        if (left.length !== right.length) return false;
        let difference = 0;
        for (let index = 0; index < left.length; index += 1) {
            difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
        }
        return difference === 0;
    };

    const setBusy = (form, busy, label) => {
        const button = form.querySelector('[type="submit"]');
        button.disabled = busy;
        button.innerHTML = busy
            ? 'Please wait…'
            : `${label} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>`;
    };

    registerForm.addEventListener('submit', async event => {
        event.preventDefault();
        setStatus('');
        if (!registerForm.reportValidity()) return;

        const email = $('#register-email').value.trim().toLowerCase();
        const password = $('#register-password').value;
        const confirmation = $('#register-confirm').value;
        const rules = passwordRules(password);
        if (Object.values(rules).some(valid => !valid)) {
            setStatus('Use at least 8 characters, with a letter, number, and special character.');
            return;
        }
        if (password !== confirmation) {
            setStatus('The passwords do not match.');
            return;
        }

        const accounts = readAccounts();
        if (accounts.some(account => account.email === email)) {
            setStatus('An account with that email already exists. Sign in instead.');
            return;
        }

        setBusy(registerForm, true, 'Create account');
        try {
            const salt = crypto.getRandomValues(new Uint8Array(16));
            const hash = await hashPassword(password, salt);
            const account = {
                email,
                salt: toBase64(salt),
                hash: toHex(hash),
                iterations: ITERATIONS,
                createdAt: new Date().toISOString()
            };
            localStorage.setItem(ACCOUNT_KEY, JSON.stringify([...accounts, account]));
            sessionStorage.setItem('devstart-session-email', email);
            location.href = 'dashboard.html';
        } catch (error) {
            setStatus(error.message || 'The account could not be saved in this browser.');
            setBusy(registerForm, false, 'Create account');
        }
    });

    signInForm.addEventListener('submit', async event => {
        event.preventDefault();
        setStatus('');
        if (!signInForm.reportValidity()) return;

        const email = $('#signin-email').value.trim().toLowerCase();
        const password = $('#signin-password').value;
        const account = readAccounts().find(item => item.email === email);
        if (!account) {
            setStatus('Email or password is incorrect.');
            return;
        }

        setBusy(signInForm, true, 'Sign in');
        try {
            const calculated = await hashPassword(password, fromBase64(account.salt));
            if (!sameHash(toHex(calculated), account.hash)) {
                setStatus('Email or password is incorrect.');
                setBusy(signInForm, false, 'Sign in');
                return;
            }
            sessionStorage.setItem('devstart-session-email', email);
            location.href = 'dashboard.html';
        } catch (error) {
            setStatus(error.message || 'Sign in could not be completed.');
            setBusy(signInForm, false, 'Sign in');
        }
    });
})();

