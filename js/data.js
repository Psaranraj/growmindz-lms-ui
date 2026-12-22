// ---------- Sample data. In the real project this comes from the backend. ----------
const goals = [
  { id: 'web', name: 'Build websites', color: 'blue', jobs: 'Front-end developer, full stack developer' },
  { id: 'data', name: 'Work with data', color: 'green', jobs: 'Data analyst, reporting analyst' },
  { id: 'ai', name: 'Make AI tools', color: 'pink', jobs: 'AI application developer, junior ML engineer' },
  { id: 'design', name: 'Design apps', color: 'yellow', jobs: 'UI designer, product designer' },
  { id: 'test', name: 'Test software', color: 'orange', jobs: 'Manual tester, automation tester' },
  { id: 'job', name: 'Crack interviews', color: 'sky', jobs: 'Any first job in software' }
];

const courses = [
  { id: 'html', goal: 'web', title: 'HTML and CSS', about: 'Build and style your first real pages.', weeks: 3, level: 'Beginner', price: 4000, modules: ['Page structure', 'Text, links and images', 'Colour and type', 'Layout with flex and grid'] },
  { id: 'js', goal: 'web', title: 'JavaScript Foundations', about: 'Make pages respond, and learn to think in code.', weeks: 6, level: 'Beginner', price: 9000, modules: ['Values and variables', 'Decisions and loops', 'Functions', 'Arrays and objects', 'The page and events', 'Fetching data'] },
  { id: 'fullstack', goal: 'web', title: 'Full Stack with React and Node', about: 'Take one product from first screen to live database.', weeks: 16, level: 'Intermediate', price: 28000, modules: ['HTML and CSS', 'JavaScript', 'Pages that respond', 'React components', 'State and forms', 'Node and Express', 'MySQL and Prisma', 'Final project'] },
  { id: 'sql', goal: 'data', title: 'SQL and Dashboards', about: 'Ask questions of real tables and show the answer.', weeks: 5, level: 'Beginner', price: 7500, modules: ['Tables and rows', 'Filter and sort', 'Join tables', 'Group and total', 'Your first dashboard'] },
  { id: 'python', goal: 'data', title: 'Python for Data', about: 'Clean messy files and find what matters in them.', weeks: 8, level: 'Beginner', price: 12000, modules: ['Python basics', 'Lists and dictionaries', 'Functions', 'Files', 'Tables in Python', 'Charts', 'Final project'] },
  { id: 'ml', goal: 'ai', title: 'Machine Learning Basics', about: 'Train a model, then find out if you can trust it.', weeks: 10, level: 'Intermediate', price: 18000, modules: ['What a model is', 'Prepare the data', 'Predict a number', 'Predict a group', 'Check the result', 'Final project'] },
  { id: 'aiapps', goal: 'ai', title: 'Build Apps with AI', about: 'Add chat, search and summaries to an app you made.', weeks: 6, level: 'Intermediate', price: 14000, modules: ['How language models work', 'Write good prompts', 'Call an AI service', 'Search your own files', 'Final project'] },
  { id: 'ui', goal: 'design', title: 'App Design', about: 'Plan, draw and test screens people can use at once.', weeks: 6, level: 'Beginner', price: 9500, modules: ['See like a designer', 'Type and colour', 'Layout', 'Buttons and forms', 'Test with people', 'Final project'] },
  { id: 'testing', goal: 'test', title: 'Software Testing', about: 'Break things on purpose, then write it up clearly.', weeks: 7, level: 'Beginner', price: 10000, modules: ['How testers think', 'Test cases', 'Bug reports', 'Test an API', 'Automate a browser', 'Final project'] },
  { id: 'interview', goal: 'job', title: 'Interview Practice', about: 'Mock rounds, a sharper resume and honest feedback.', weeks: 4, level: 'Beginner', price: 3000, modules: ['Resume', 'Explain your project', 'Coding round', 'HR round'] }
];

const parts = [
  { title: 'Components and props', kind: 'Video, 12 minutes', done: true, link: 'lesson' },
  { title: 'Lists and keys', kind: 'Video, 9 minutes', done: true, link: 'lesson' },
  { title: 'Pass a function down', kind: 'Video, 11 minutes', done: false, link: 'lesson' },
  { title: 'Quiz: React components', kind: '5 questions', done: false, link: 'quiz' },
  { title: 'Build a course card', kind: 'Assignment, due Thursday', done: false, link: 'assignment' }
];

const tests = {
  quiz: {
    title: 'Quiz: React components', pass: 3, minutes: 0,
    questions: [
      { ask: 'What does a React component return?', options: ['The JSX to show on the page', 'A CSS file', 'A database row', 'A new browser tab'], answer: 0 },
      { ask: 'How does Card read its title?', code: '<Card title="React" />', options: ['state.title', 'props.title', 'Card.title', 'this.html'], answer: 1 },
      { ask: 'Why does each item in a list need a key?', options: ['To set its colour', 'To sort the list', 'So React can tell the items apart', 'To make it clickable'], answer: 2 },
      { ask: 'Which one passes a function without running it?', options: ['onSave={handleSave()}', 'onSave="handleSave"', 'onSave={handleSave}', 'onSave=handleSave()'], answer: 2 },
      { ask: 'Can a component change its own props?', options: ['Yes, at any time', 'Only inside a loop', 'Only on the first render', 'No, props are read-only'], answer: 3 }
    ]
  },
  final: {
    title: 'Final test: Full Stack', pass: 6, minutes: 30,
    questions: [
      { ask: 'Which tag holds the main content of a page?', options: ['<main>', '<br>', '<meta>', '<b>'], answer: 0 },
      { ask: 'Which CSS line puts children in a row?', options: ['color: row', 'display: flex', 'float: none', 'position: row'], answer: 1 },
      { ask: 'What does this give?', code: '[1, 2, 3].map((n) => n * 2)', options: ['[1, 2, 3]', '6', '[2, 4, 6]', '[3, 4, 5]'], answer: 2 },
      { ask: 'What does this give?', code: '5 === "5"', options: ['true', 'false', '"5"', 'An error'], answer: 1 },
      { ask: 'Which hook keeps a value between renders and updates the screen when it changes?', options: ['useState', 'useRow', 'useStyle', 'useServer'], answer: 0 },
      { ask: 'Which status code means "created"?', options: ['200', '201', '404', '500'], answer: 1 },
      { ask: 'Which Express route reads a list of courses?', options: ['app.delete("/courses", list)', 'app.listen("/courses")', 'app.get("/courses", list)', 'app.close("/courses")'], answer: 2 },
      { ask: 'Which SQL keeps only the paid rows?', options: ['ORDER BY paid', 'WHERE paid = 1', 'GROUP paid', 'JOIN paid'], answer: 1 },
      { ask: 'How should an app store passwords?', options: ['As plain text', 'In the page address', 'As a salted hash', 'In a CSS file'], answer: 2 },
      { ask: 'Where should an app check that a user is an admin?', options: ['On the server, for every request', 'Only in the menu', 'Only on the sign-in page', 'In the page title'], answer: 0 }
    ]
  }
};

// Each test is [list of inputs, expected answer]. The first two are shown, the rest are hidden.
const problems = [
  { id: 'double', title: 'Double it', level: 'Easy', topic: 'Numbers', points: 10, text: 'Return the number multiplied by two.', input: 'n', tests: [[[4], 8], [[0], 0], [[-3], -6]] },
  { id: 'vowels', title: 'Count the vowels', level: 'Easy', topic: 'Text', points: 10, text: 'Return how many letters in the word are a, e, i, o or u. Capital letters count too.', input: 'word', tests: [[['Growmindz'], 2], [['Sky'], 0], [['AEIOU'], 5]] },
  { id: 'largest', title: 'Find the largest', level: 'Easy', topic: 'Arrays', points: 10, text: 'Return the largest number in the list. The list always has at least one number.', input: 'list', tests: [[[[3, 9, 2]], 9], [[[-5, -2]], -2], [[[7]], 7]] },
  { id: 'words', title: 'Reverse the words', level: 'Medium', topic: 'Text', points: 20, text: 'Return the words in reverse order, with one space between them.', input: 'line', tests: [[['learn by doing'], 'doing by learn'], [['one'], 'one'], [['  two   words '], 'words two']] },
  { id: 'unique', title: 'Remove the repeats', level: 'Medium', topic: 'Arrays', points: 20, text: 'Return the list with repeats removed. Keep the first of each and keep the order.', input: 'list', tests: [[[[1, 2, 2, 3, 1]], [1, 2, 3]], [[[]], []], [[['a', 'a']], ['a']]] },
  { id: 'brackets', title: 'Balanced brackets', level: 'Medium', topic: 'Stacks', points: 20, text: 'Return true when every bracket in the text closes in the right order. The text holds only ( ) [ ] { }.', input: 'text', tests: [[['([]){}'], true], [['(]'], false], [['(('], false], [[''], true]] },
  { id: 'batches', title: 'Count each batch', level: 'Medium', topic: 'Objects', points: 20, text: 'Return an object that says how many times each batch name appears.', input: 'names', tests: [[[['A', 'B', 'A']], { A: 2, B: 1 }], [[[]], {}], [[['Evening']], { Evening: 1 }]] },
  { id: 'longest', title: 'Longest run without repeats', level: 'Hard', topic: 'Text', points: 40, text: 'Return the length of the longest stretch of the text in which no letter repeats.', input: 'text', tests: [[['abcabcbb'], 3], [['bbbb'], 1], [[''], 0], [['pwwkew'], 3]] },
  { id: 'timings', title: 'Merge class timings', level: 'Hard', topic: 'Arrays', points: 40, text: 'Each class is [start, end]. Join classes that overlap or touch, and return them from earliest to latest.', input: 'classes', tests: [[[[[9, 11], [10, 12], [14, 15]]], [[9, 12], [14, 15]]], [[[[1, 4], [4, 6]]], [[1, 6]]], [[[[5, 6], [1, 2]]], [[1, 2], [5, 6]]]] }
];

const rubric = [
  { name: 'It works', points: [2, 4, 6, 8, 10], says: ['Does not run', 'Runs, wrong result', 'Shows one card', 'Shows every card', 'Handles an empty list too'] },
  { name: 'Easy to read', points: [2, 4, 6], says: ['Hard to follow', 'Clear with effort', 'Clear at once'] },
  { name: 'Explained', points: [1, 2, 3, 4], says: ['No note', 'Short note', 'Explains most choices', 'Explains every choice'] }
];

// ---------- What changes while you use the prototype ----------
const state = {
  role: 'public', user: '', goal: 'web', goalFilter: 'all', level: 'All levels', search: '',
  module: 4, tab: 'Notes', at: 185, playing: false, lessonDone: false,
  notes: [{ at: 74, text: 'Props go down. Events come back up.' }, { at: 162, text: 'Pass the function itself, not the result of calling it.' }],
  test: null, attempts: 2, finalPassed: false, quizPassed: false,
  solved: ['double', 'largest'], code: {}, problemLevel: 'All', problemSearch: '', results: null, showName: true,
  points: 310, seenPoints: 310, party: false, streak: 5, today: false, submission: null, payment: 'UPI', paying: false, receipt: null, payFilter: 'All', paySearch: '', nextPayment: 1052,
  lessons: [
    { id: 1, module: 0, title: 'How testers think', kind: 'Video' }, { id: 2, module: 0, title: 'Find five bugs in a login page', kind: 'Assignment' },
    { id: 3, module: 1, title: 'Write a test case', kind: 'Video' }, { id: 4, module: 1, title: 'Quiz: test cases', kind: 'Quiz' },
    { id: 5, module: 2, title: 'A bug report people act on', kind: 'Reading' },
    { id: 6, module: 3, title: 'Send your first request', kind: 'Video' }, { id: 7, module: 4, title: 'Let the browser click for you', kind: 'Video' },
    { id: 8, module: 5, title: 'Test a shop from start to finish', kind: 'Assignment' }
  ],
  lesson: 1, nextId: 9, courseSent: false,
  work: [
    { name: 'Nila Sekar', sent: 'today, 9:12', marks: [8, 4, 3], note: 'I was not sure where the list should live, so I kept it in the parent.', feedback: '', done: false },
    { name: 'Karthik Raman', sent: 'today, 8:40', marks: [6, 4, 2], note: 'The empty list still shows a blank box.', feedback: '', done: false },
    { name: 'Sneha Joseph', sent: 'yesterday, 21:05', marks: [8, 6, 3], note: '', feedback: '', done: false },
    { name: 'Imran Sheikh', sent: 'yesterday, 18:30', marks: [10, 6, 4], note: 'Added a message for no courses.', feedback: 'Handling the empty list was a good call.', done: true }
  ],
  marking: 0,
  jobs: [
    { what: 'Software Testing has changes to review', why: 'Sent by Arun Prakash yesterday', act: 'Approve changes', after: 'Changes are live', color: 'orange', done: false },
    { what: 'One payment did not go through', why: 'Sneha Joseph, Full Stack with React and Node', act: 'Send payment link', after: 'Link sent', color: 'pink', done: false },
    { what: 'Python, evening has 2 seats left', why: 'Starts 11 January, 18 people waiting', act: 'Open another batch', after: 'Batch opened', color: 'sky', done: false }
  ],
  payments: [
    { id: 'GM-P-1051', who: 'Sneha Joseph', course: 'fullstack', amount: 28000, way: 'Card', date: '2026-12-21', status: 'Failed' },
    { id: 'GM-P-1050', who: 'Anu Mathew', course: 'python', amount: 12000, way: 'UPI', date: '2026-12-21', status: 'Paid' },
    { id: 'GM-P-1049', who: 'Farook Ali', course: 'python', amount: 12000, way: 'At the institute', date: '2026-12-19', status: 'Waiting' },
    { id: 'GM-P-1048', who: 'Deepa Rajan', course: 'testing', amount: 10000, way: 'UPI', date: '2026-12-17', status: 'Paid' },
    { id: 'GM-P-1047', who: 'Joel Thomas', course: 'ui', amount: 9500, way: 'Card', date: '2026-12-14', status: 'Refunded' },
    { id: 'GM-P-1046', who: 'Rohit Verma', course: 'python', amount: 12000, way: 'UPI', date: '2026-12-11', status: 'Paid' },
    { id: 'GM-P-1045', who: 'Harini Suresh', course: 'ml', amount: 18000, way: 'Card', date: '2026-12-08', status: 'Paid' },
    { id: 'GM-P-1039', who: 'Nila Sekar', course: 'fullstack', amount: 28000, way: 'UPI', date: '2026-10-31', status: 'Paid' },
    { id: 'GM-P-1012', who: 'Nila Sekar', course: 'html', amount: 4000, way: 'UPI', date: '2026-10-05', status: 'Paid' }
  ],
  peopleRole: 'Everyone', peopleSearch: '', panel: '', csv: 'name,email\nAsha Kumar,asha@example.com\nVijay Anand,vijay@example\nNila Sekar,nila@example.com\nPriya Das,priya@example.com',
  people: [
    { name: 'Nila Sekar', email: 'nila@example.com', role: 'Student', batch: 'Full Stack, morning', seen: 'Today', active: true },
    { name: 'Arun Prakash', email: 'arun@example.com', role: 'Instructor', batch: '2 batches', seen: 'Today', active: true },
    { name: 'Karthik Raman', email: 'karthik@example.com', role: 'Student', batch: 'Full Stack, morning', seen: 'Today', active: true },
    { name: 'Sneha Joseph', email: 'sneha@example.com', role: 'Student', batch: 'Full Stack, morning', seen: 'Yesterday', active: true },
    { name: 'Divya Menon', email: 'divya@example.com', role: 'Admin', batch: '', seen: 'Today', active: true },
    { name: 'Imran Sheikh', email: 'imran@example.com', role: 'Student', batch: 'Full Stack, morning', seen: '18 December', active: true },
    { name: 'Rohit Verma', email: 'rohit@example.com', role: 'Student', batch: 'Python, evening', seen: '2 December', active: false }
  ],
  batches: [
    { name: 'Full Stack, morning', course: 'fullstack', teacher: 'Arun Prakash', start: '2026-11-02', seats: 30, taken: 26 },
    { name: 'Python, evening', course: 'python', teacher: 'Meena Ravi', start: '2027-01-11', seats: 25, taken: 23 },
    { name: 'Testing, weekend', course: 'testing', teacher: 'Arun Prakash', start: '2027-01-16', seats: 20, taken: 7 }
  ]
};
