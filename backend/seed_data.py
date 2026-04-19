"""Seed data for FrontForge: problems and badges."""
import uuid
from datetime import datetime, timezone


def _now():
    return datetime.now(timezone.utc)


def _problem(order, title, difficulty, description, starter_code, test_cases, tags, points=None, preview_libs=None):
    if points is None:
        points = {'easy': 50, 'medium': 100, 'hard': 200}.get(difficulty, 50)
    return {
        'id': str(uuid.uuid4()),
        'order': order,
        'title': title,
        'difficulty': difficulty,
        'description': description,
        'starter_code': starter_code,
        'test_cases': test_cases,
        'tags': tags,
        'points': points,
        'preview_libs': preview_libs or [],
        'created_at': _now(),
    }


def _tc(tc_type, description, assertion, selector=None, expected=None, attr=None, style_prop=None, points=10):
    return {
        'id': str(uuid.uuid4()),
        'type': tc_type,
        'description': description,
        'assertion': assertion,
        'selector': selector,
        'expected': expected,
        'attr': attr,
        'styleProp': style_prop,
        'points': points,
    }


def build_problems():
    problems = []

    # --- EASY ---
    problems.append(_problem(
        1,
        'Hello Heading',
        'easy',
        '## Hello Heading\n\nCreate an `<h1>` element with the text **Hello, FrontForge!** inside the body.\n\n### Requirements\n- The page must contain exactly one `h1` element.\n- Its text content should be `Hello, FrontForge!`.',
        {
            'html': '<!-- Write your HTML here -->\n',
            'css': '',
            'js': '',
        },
        [
            _tc('dom', 'An <h1> element exists', 'exists', selector='h1'),
            _tc('dom', '<h1> text is "Hello, FrontForge!"', 'hasText', selector='h1', expected='Hello, FrontForge!'),
        ],
        ['html', 'basics'],
    ))

    problems.append(_problem(
        2,
        'Center a Div',
        'easy',
        '## Center a Div\n\nMake the element with id `box` horizontally **and** vertically centered within the viewport.\n\n### Requirements\n- Use any CSS technique (flexbox recommended).\n- The `#box` must be visually centered.',
        {
            'html': '<div id="box">Center me</div>\n',
            'css': '/* Center #box */\n',
            'js': '',
        },
        [
            _tc('dom', '#box exists', 'exists', selector='#box'),
            _tc('style', 'body uses flex layout', 'hasStyle', selector='body', style_prop='display', expected='flex'),
            _tc('style', 'body justifies content center', 'hasStyle', selector='body', style_prop='justifyContent', expected='center'),
            _tc('style', 'body aligns items center', 'hasStyle', selector='body', style_prop='alignItems', expected='center'),
        ],
        ['css', 'flexbox', 'layout'],
    ))

    problems.append(_problem(
        3,
        'Styled Button',
        'easy',
        '## Styled Button\n\nCreate a `<button>` with the class `btn-primary` and text `Click Me`.\n\n### Requirements\n- Must have class `btn-primary`.\n- Text content must be `Click Me`.\n- Background color must be `rgb(14, 165, 233)` (sky blue).',
        {
            'html': '<!-- Add your button here -->\n',
            'css': '.btn-primary {\n  /* style it */\n}\n',
            'js': '',
        },
        [
            _tc('dom', 'A button exists', 'exists', selector='button'),
            _tc('dom', 'Button has class btn-primary', 'hasClass', selector='button', expected='btn-primary'),
            _tc('dom', 'Button text is "Click Me"', 'hasText', selector='button', expected='Click Me'),
            _tc('style', 'Background color is sky blue', 'hasStyle', selector='.btn-primary', style_prop='backgroundColor', expected='rgb(14, 165, 233)'),
        ],
        ['html', 'css', 'buttons'],
    ))

    problems.append(_problem(
        4,
        'Unordered List of Fruits',
        'easy',
        '## Unordered List of Fruits\n\nCreate a `<ul>` with three `<li>` children: `Apple`, `Banana`, `Cherry` (in that exact order).',
        {
            'html': '<!-- Build your list here -->\n',
            'css': '',
            'js': '',
        },
        [
            _tc('dom', 'A ul element exists', 'exists', selector='ul'),
            _tc('dom', 'ul has 3 list items', 'childCount', selector='ul', expected=3),
            _tc('dom', 'First li is Apple', 'hasText', selector='ul li:nth-child(1)', expected='Apple'),
            _tc('dom', 'Second li is Banana', 'hasText', selector='ul li:nth-child(2)', expected='Banana'),
            _tc('dom', 'Third li is Cherry', 'hasText', selector='ul li:nth-child(3)', expected='Cherry'),
        ],
        ['html', 'lists'],
    ))

    problems.append(_problem(
        5,
        'External Link',
        'easy',
        '## External Link\n\nCreate an anchor `<a>` tag:\n- `href` points to `https://developer.mozilla.org`\n- Opens in a new tab (`target="_blank"`)\n- Text content is `MDN Web Docs`.',
        {'html': '', 'css': '', 'js': ''},
        [
            _tc('dom', 'Anchor exists', 'exists', selector='a'),
            _tc('dom', 'href is MDN', 'hasAttr', selector='a', attr='href', expected='https://developer.mozilla.org'),
            _tc('dom', 'target is _blank', 'hasAttr', selector='a', attr='target', expected='_blank'),
            _tc('dom', 'Text is MDN Web Docs', 'hasText', selector='a', expected='MDN Web Docs'),
        ],
        ['html', 'links'],
    ))

    problems.append(_problem(
        6,
        'Hello via Console',
        'easy',
        '## Hello via Console\n\nUse JavaScript to log the exact string `Hello World` to the console.',
        {'html': '', 'css': '', 'js': '// console.log(...)\n'},
        [
            _tc('output', 'Console contains "Hello World"', 'consoleContains', expected='Hello World'),
        ],
        ['javascript', 'console'],
    ))

    # --- MEDIUM ---
    problems.append(_problem(
        7,
        'Navbar Layout',
        'medium',
        '## Navbar Layout\n\nBuild a horizontal `<nav>` containing three links: `Home`, `About`, `Contact`.\n\n### Requirements\n- A `<nav>` element exists.\n- Three `<a>` tags inside the nav.\n- The nav uses flexbox to lay items horizontally.',
        {
            'html': '<nav>\n  <!-- add links -->\n</nav>\n',
            'css': 'nav {\n  /* make it horizontal */\n}\n',
            'js': '',
        },
        [
            _tc('dom', 'nav exists', 'exists', selector='nav'),
            _tc('dom', 'nav has 3 links', 'childCount', selector='nav', expected=3),
            _tc('style', 'nav uses flex', 'hasStyle', selector='nav', style_prop='display', expected='flex'),
            _tc('dom', 'Link 1 is Home', 'hasText', selector='nav a:nth-of-type(1)', expected='Home'),
            _tc('dom', 'Link 2 is About', 'hasText', selector='nav a:nth-of-type(2)', expected='About'),
            _tc('dom', 'Link 3 is Contact', 'hasText', selector='nav a:nth-of-type(3)', expected='Contact'),
        ],
        ['html', 'css', 'flexbox'],
    ))

    problems.append(_problem(
        8,
        'Card Component',
        'medium',
        '## Card Component\n\nCreate a card with class `card` containing:\n- An `<h2>` with text `Product Title`\n- A `<p>` with text `A compelling description here.`\n- A button with class `buy` and text `Buy now`.\n\nThe card must have a border-radius of at least 8px and a visible border.',
        {
            'html': '<div class="card">\n  <!-- fill me -->\n</div>\n',
            'css': '.card {\n  /* style the card */\n}\n',
            'js': '',
        },
        [
            _tc('dom', '.card exists', 'exists', selector='.card'),
            _tc('dom', 'Has h2 inside card', 'exists', selector='.card h2'),
            _tc('dom', 'h2 text is Product Title', 'hasText', selector='.card h2', expected='Product Title'),
            _tc('dom', 'Has p inside card', 'exists', selector='.card p'),
            _tc('dom', 'Has .buy button', 'exists', selector='.card .buy'),
            _tc('dom', 'Buy button text', 'hasText', selector='.card .buy', expected='Buy now'),
            _tc('style', 'Card has border-radius', 'styleGreaterThan', selector='.card', style_prop='borderTopLeftRadius', expected=7),
        ],
        ['css', 'components'],
    ))

    problems.append(_problem(
        9,
        'Counter App',
        'medium',
        '## Counter App\n\nBuild a counter:\n- A `<button id="inc">+</button>` increments the value.\n- A `<button id="dec">-</button>` decrements the value.\n- A `<span id="count">0</span>` displays the current value.\n\nAfter the test clicks `#inc` three times and `#dec` once, `#count` should read `2`.',
        {
            'html': '<div>\n  <button id="dec">-</button>\n  <span id="count">0</span>\n  <button id="inc">+</button>\n</div>\n',
            'css': 'button { margin: 0 8px; }',
            'js': '// Wire up click handlers\n',
        },
        [
            _tc('dom', '#inc exists', 'exists', selector='#inc'),
            _tc('dom', '#dec exists', 'exists', selector='#dec'),
            _tc('dom', '#count exists', 'exists', selector='#count'),
            _tc('output', 'Counter works: +++ - = 2', 'simulate', selector=None, expected={'clicks': [['#inc', 3], ['#dec', 1]], 'check': {'selector': '#count', 'text': '2'}}),
        ],
        ['javascript', 'dom', 'events'],
    ))

    problems.append(_problem(
        10,
        'Toggle Theme Class',
        'medium',
        '## Toggle Theme Class\n\nBuild a `<button id="toggle">Toggle</button>` that toggles the `dark` class on the `body` element each time it is clicked.\n\nInitially the body should NOT have the `dark` class. After one click, it should. After two clicks, it should NOT again.',
        {
            'html': '<button id="toggle">Toggle</button>\n',
            'css': '.dark { background: #111; color: #eee; }',
            'js': '// wire up #toggle to toggle body.dark\n',
        },
        [
            _tc('dom', '#toggle exists', 'exists', selector='#toggle'),
            _tc('output', 'One click adds .dark', 'simulate', expected={'clicks': [['#toggle', 1]], 'check': {'selector': 'body', 'hasClass': 'dark'}}),
            _tc('output', 'Two clicks removes .dark', 'simulate', expected={'clicks': [['#toggle', 2]], 'check': {'selector': 'body', 'hasClass': 'dark', 'not': True}}),
        ],
        ['javascript', 'events'],
    ))

    problems.append(_problem(
        11,
        'Two-Column Layout',
        'medium',
        '## Two-Column Layout\n\nCreate `<main>` that is a flex container with two children: `<aside>` and `<section>` side by side.\n\n- `main` uses `display: flex`.\n- `aside` takes 30% width (`flex: 0 0 30%`).\n- `section` takes the remaining space (`flex: 1`).',
        {
            'html': '<main>\n  <aside>Sidebar</aside>\n  <section>Content</section>\n</main>\n',
            'css': 'main { /* flex */ }\naside { /* 30% */ }\nsection { /* fill */ }\n',
            'js': '',
        },
        [
            _tc('dom', 'main exists', 'exists', selector='main'),
            _tc('dom', 'aside exists', 'exists', selector='main aside'),
            _tc('dom', 'section exists', 'exists', selector='main section'),
            _tc('style', 'main is flex', 'hasStyle', selector='main', style_prop='display', expected='flex'),
        ],
        ['css', 'flexbox', 'layout'],
    ))

    problems.append(_problem(
        12,
        'Tailwind Badge',
        'medium',
        '## Tailwind Badge\n\nUsing Tailwind CSS (enabled in the preview), create a `<span>` with class list `inline-flex items-center px-3 py-1 rounded-full bg-emerald-500 text-white` and text `Live`.',
        {
            'html': '<!-- Tailwind classes only -->\n',
            'css': '',
            'js': '',
        },
        [
            _tc('dom', 'span exists', 'exists', selector='span'),
            _tc('dom', 'Span has classes', 'hasClass', selector='span', expected='rounded-full'),
            _tc('dom', 'Span has bg-emerald-500', 'hasClass', selector='span', expected='bg-emerald-500'),
            _tc('dom', 'Span text is Live', 'hasText', selector='span', expected='Live'),
        ],
        ['tailwind', 'css', 'utility'],
        preview_libs=['tailwind'],
    ))

    # --- HARD ---
    problems.append(_problem(
        13,
        'Responsive Grid of Cards',
        'hard',
        '## Responsive Grid of Cards\n\nCreate a container `.grid` that uses CSS grid to display 6 `.card` children responsively:\n- At least `display: grid`.\n- `grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));`\n- `gap: 16px`.',
        {
            'html': '<div class="grid">\n  <div class="card">1</div>\n  <div class="card">2</div>\n  <div class="card">3</div>\n  <div class="card">4</div>\n  <div class="card">5</div>\n  <div class="card">6</div>\n</div>\n',
            'css': '.grid {\n  /* grid it */\n}\n.card { padding: 16px; background: #1f2937; color: white; border-radius: 8px; }\n',
            'js': '',
        },
        [
            _tc('dom', '.grid exists', 'exists', selector='.grid'),
            _tc('dom', '.grid has 6 cards', 'childCount', selector='.grid', expected=6),
            _tc('style', '.grid uses grid', 'hasStyle', selector='.grid', style_prop='display', expected='grid'),
            _tc('style', '.grid has gap 16px', 'hasStyle', selector='.grid', style_prop='gap', expected='16px'),
        ],
        ['css', 'grid', 'responsive'],
    ))

    problems.append(_problem(
        14,
        'Todo App Basic',
        'hard',
        '## Todo App Basic\n\nBuild a todo:\n- An `<input id="todo-input"/>` and a `<button id="add">Add</button>`.\n- A `<ul id="todos"></ul>` renders each added item as an `<li>`.\n\nAfter the test types `Read book` into the input and clicks `#add`, a new `<li>` with text `Read book` should appear inside `#todos`.',
        {
            'html': '<div>\n  <input id="todo-input" placeholder="New todo" />\n  <button id="add">Add</button>\n  <ul id="todos"></ul>\n</div>\n',
            'css': 'li { padding: 4px 0; }',
            'js': '// Wire up #add to append #todo-input value as <li> into #todos\n',
        },
        [
            _tc('dom', 'Input exists', 'exists', selector='#todo-input'),
            _tc('dom', 'Add button exists', 'exists', selector='#add'),
            _tc('dom', 'Todo list exists', 'exists', selector='#todos'),
            _tc('output', 'Typing and clicking adds an item', 'simulate', expected={'type': {'selector': '#todo-input', 'value': 'Read book'}, 'clicks': [['#add', 1]], 'check': {'selector': '#todos li:last-child', 'text': 'Read book'}}),
        ],
        ['javascript', 'dom', 'events'],
    ))

    problems.append(_problem(
        15,
        'Accordion',
        'hard',
        '## Accordion\n\nBuild an accordion:\n- A `<button class="acc-trigger">Show</button>`.\n- A `<div class="acc-panel" hidden>Hidden content</div>` immediately after.\n\nClicking the trigger should toggle the `hidden` attribute on `.acc-panel`.',
        {
            'html': '<button class="acc-trigger">Show</button>\n<div class="acc-panel" hidden>Hidden content</div>\n',
            'css': '',
            'js': '// Toggle .acc-panel[hidden] on click\n',
        },
        [
            _tc('dom', 'Trigger exists', 'exists', selector='.acc-trigger'),
            _tc('dom', 'Panel exists', 'exists', selector='.acc-panel'),
            _tc('output', 'One click shows panel', 'simulate', expected={'clicks': [['.acc-trigger', 1]], 'check': {'selector': '.acc-panel', 'attr': 'hidden', 'absent': True}}),
            _tc('output', 'Two clicks hides panel again', 'simulate', expected={'clicks': [['.acc-trigger', 2]], 'check': {'selector': '.acc-panel', 'attr': 'hidden', 'absent': False}}),
        ],
        ['javascript', 'events', 'a11y'],
    ))

    problems.append(_problem(
        16,
        'Calculator Sum',
        'hard',
        '## Calculator Sum\n\nBuild a minimal calculator:\n- Two inputs: `<input id="a" type="number">`, `<input id="b" type="number">`.\n- A `<button id="sum">Sum</button>`.\n- A `<span id="result"></span>`.\n\nWhen the button is clicked, display the sum of a + b inside `#result`.',
        {
            'html': '<input id="a" type="number" />\n<input id="b" type="number" />\n<button id="sum">Sum</button>\n<span id="result"></span>\n',
            'css': 'input { width: 80px; margin-right: 6px; }',
            'js': '// Wire up sum logic\n',
        },
        [
            _tc('dom', '#a exists', 'exists', selector='#a'),
            _tc('dom', '#b exists', 'exists', selector='#b'),
            _tc('output', 'Computes 3 + 5 = 8', 'simulate', expected={'type': [{'selector': '#a', 'value': '3'}, {'selector': '#b', 'value': '5'}], 'clicks': [['#sum', 1]], 'check': {'selector': '#result', 'text': '8'}}),
            _tc('output', 'Computes 10 + 12 = 22', 'simulate', expected={'type': [{'selector': '#a', 'value': '10'}, {'selector': '#b', 'value': '12'}], 'clicks': [['#sum', 1]], 'check': {'selector': '#result', 'text': '22'}}),
        ],
        ['javascript', 'dom', 'events'],
    ))

    return problems


def build_badges():
    return [
        {'id': 'first-solve', 'name': 'First Solve', 'description': 'Solve your first problem', 'icon': 'sparkles', 'criteria': {'type': 'first_solve', 'value': 1}},
        {'id': 'easy-5', 'name': 'Warming Up', 'description': 'Solve 5 easy problems', 'icon': 'flame', 'criteria': {'type': 'easy_count', 'value': 5}},
        {'id': 'medium-3', 'name': 'Middleweight', 'description': 'Solve 3 medium problems', 'icon': 'swords', 'criteria': {'type': 'medium_count', 'value': 3}},
        {'id': 'hard-1', 'name': 'Heavy Lifter', 'description': 'Solve your first hard problem', 'icon': 'dumbbell', 'criteria': {'type': 'hard_count', 'value': 1}},
        {'id': 'hard-3', 'name': 'Hard Hitter', 'description': 'Solve 3 hard problems', 'icon': 'trophy', 'criteria': {'type': 'hard_count', 'value': 3}},
        {'id': 'solver-10', 'name': 'Problem Solver', 'description': 'Solve 10 total problems', 'icon': 'target', 'criteria': {'type': 'total_count', 'value': 10}},
        {'id': 'solver-25', 'name': 'Code Ninja', 'description': 'Solve 25 total problems', 'icon': 'star', 'criteria': {'type': 'total_count', 'value': 25}},
        {'id': 'streak-3', 'name': 'On Fire', 'description': '3-day streak', 'icon': 'flame', 'criteria': {'type': 'streak', 'value': 3}},
        {'id': 'streak-7', 'name': 'Week Warrior', 'description': '7-day streak', 'icon': 'calendar', 'criteria': {'type': 'streak', 'value': 7}},
        {'id': 'points-500', 'name': 'Rising Star', 'description': 'Earn 500 points', 'icon': 'star', 'criteria': {'type': 'points', 'value': 500}},
        {'id': 'points-1000', 'name': 'Elite Coder', 'description': 'Earn 1000 points', 'icon': 'medal', 'criteria': {'type': 'points', 'value': 1000}},
    ]


async def seed_if_empty(db):
    p_count = await db.problems.count_documents({})
    if p_count == 0:
        problems = build_problems()
        await db.problems.insert_many(problems)
        print(f"Seeded {len(problems)} problems")
    b_count = await db.badges.count_documents({})
    if b_count == 0:
        badges = build_badges()
        # ensure fields
        for b in badges:
            b['created_at'] = _now()
        await db.badges.insert_many(badges)
        print(f"Seeded {len(badges)} badges")
