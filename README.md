# DevStart

DevStart is a responsive, beginner-friendly learning platform built with HTML, CSS, JavaScript, JSON, and browser storage. It has no backend or database.

## Open the project

Course lessons and quizzes load from JSON with `fetch`. From this folder, start a static file server:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`. This serves static files only; it does not add a backend.

## Pages

- `index.html` - homepage and learning roadmap
- `courses.html` - four course cards, live search suggestions, lesson results, and course quiz links
- `lesson.html` - lesson explanation, example, practice, viva check, and course notes
- `quiz.html` - separate 10-question quizzes for HTML, CSS, JavaScript, and Python
- `dashboard.html` - lesson progress and quiz score summary
- `account.html` - local demo sign-in and registration forms

## Course content

Lessons and quiz questions follow the four supplied DevStart course notes. Each course has a short practice task and oral viva prompt per lesson. The quiz bank has 10 questions for each course (40 total).

The attached notes were provided as DOCX files, so the lesson download links keep the original DOCX format:

- HTML: `assets/notes/current/Devstart_HTML_Course_Notes_and_Structure.docx`
- CSS: `assets/notes/current/DevStart-CSS-Course-Notes.docx`
- JavaScript: `assets/notes/current/DevStart-JavaScript-Course-Notes.docx`
- Python: `assets/notes/current/DevStart-Python-Course-Notes.docx`

Older handbooks from the previous project version are preserved in `assets/notes/archive/`.

## Browser storage and demo account

- `devstart-theme` stores the theme preference in Local Storage.
- `devstart-progress` stores completed lesson IDs and quiz attempts in Local Storage.
- `devstart-demo-accounts` stores demo email addresses and salted PBKDF2 password hashes in Local Storage. Plain-text passwords are not stored.
- `devstart-session-email` is kept in Session Storage for the current browser tab.

The account page is only a classroom demonstration: it has no server and does not provide real authentication or protect course data. Use a password created only for this demo. Do not use a password you use anywhere else.

## Project layout

```text
DevStart/
|-- index.html
|-- courses.html
|-- lesson.html
|-- quiz.html
|-- dashboard.html
|-- account.html
|-- README.md
|-- assets/
|   |-- css/       shared and page styles, including responsive breakpoints
|   |-- js/        navigation, auth demo, search, lessons, quizzes, progress
|   |-- images/    hero, roadmap, quiz, and dashboard illustrations
|   |-- notes/
|   |   |-- current/   four newly supplied course-note documents
|   |   `-- archive/   previous project notes
|   `-- pdfs/      previous PDF references are kept under archive/
`-- data/          course, lesson, and quiz JSON
```

## External assets

 The application code uses no framework or runtime package.
