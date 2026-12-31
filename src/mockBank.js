// Built-in question bank behind the Mock Exam. Each question is authored with one correct answer (`a`), three
// distractors (`wrong`) and a short explanation (`why`); the four options are shuffled every time an exam is built.

export const MOCK_TOPICS = [
    {
        id: 'java-collections', name: 'Java Collections',
        aliases: ['collections', 'collection', 'hashmap', 'arraylist'],
        questions: [
            { q: 'Which collection does not allow duplicate elements?', a: 'Set', wrong: ['List', 'Queue', 'ArrayList'], why: 'A Set stores unique elements; adding a duplicate leaves it unchanged.' },
            { q: 'Which Map implementation allows one null key?', a: 'HashMap', wrong: ['Hashtable', 'TreeMap (natural ordering)', 'ConcurrentHashMap'], why: 'HashMap permits a single null key. Hashtable and ConcurrentHashMap reject nulls, and TreeMap throws on a null key.' },
            { q: 'What is the average time complexity of HashMap.get() with a good hash function?', a: 'O(1)', wrong: ['O(log n)', 'O(n)', 'O(n log n)'], why: 'A good hash spreads keys across buckets, so lookups take constant time on average.' },
            { q: 'Which Set keeps elements in the order they were inserted?', a: 'LinkedHashSet', wrong: ['HashSet', 'TreeSet', 'EnumSet'], why: 'LinkedHashSet adds a linked list over the hash table to preserve insertion order.' },
            { q: 'What does Collections.unmodifiableList(list) return?', a: 'A read-only view of the list', wrong: ['A deep copy of the list', 'A sorted copy of the list', 'The list with nulls removed'], why: 'It wraps the original list in a view that throws on any modification attempt.' },
        ],
    },
    {
        id: 'java-oop', name: 'Core Java OOP',
        aliases: ['core java', 'java oop', 'oop', 'object oriented programming', 'object-oriented programming'],
        questions: [
            { q: 'Making fields private and exposing them through getters and setters is an example of:', a: 'Encapsulation', wrong: ['Inheritance', 'Polymorphism', 'Composition'], why: 'Encapsulation bundles data with the methods that control access to it.' },
            { q: 'Method overloading means:', a: 'The same method name with different parameter lists in one class', wrong: ['A subclass replacing a parent method', 'A method calling itself', 'A method with no return type'], why: 'Overloads share a name but differ in the number or types of parameters.' },
            { q: 'Which keyword stops a class from being subclassed?', a: 'final', wrong: ['static', 'abstract', 'synchronized'], why: 'A final class cannot be extended.' },
            { q: 'Since Java 8, an interface can contain:', a: 'Default methods with a body', wrong: ['Constructors', 'Non-static instance fields', 'Protected methods'], why: 'Default methods let interfaces evolve without breaking existing implementations.' },
            { q: 'Runtime polymorphism in Java is achieved through:', a: 'Method overriding', wrong: ['Method overloading', 'Constructor chaining', 'Static binding'], why: 'The method that runs is chosen from the actual object type at runtime, which is what overriding provides.' },
        ],
    },
    {
        id: 'spring-boot', name: 'Spring Boot',
        aliases: ['springboot', 'spring'],
        questions: [
            { q: 'Which annotation combines @Configuration, @EnableAutoConfiguration and @ComponentScan?', a: '@SpringBootApplication', wrong: ['@EnableWebMvc', '@SpringBootConfiguration only', '@ComponentApplication'], why: '@SpringBootApplication is the convenience annotation placed on the main class.' },
            { q: 'Which embedded server does spring-boot-starter-web use by default?', a: 'Tomcat', wrong: ['Jetty', 'Undertow', 'GlassFish'], why: 'Tomcat is the default; Jetty or Undertow need a starter swap.' },
            { q: 'Which annotation marks a class whose methods return data straight into the response body?', a: '@RestController', wrong: ['@Controller alone', '@Repository', '@Service'], why: '@RestController is @Controller plus @ResponseBody on every method.' },
            { q: 'Where are application settings placed by default?', a: 'application.properties (or application.yml) in src/main/resources', wrong: ['pom.xml', 'web.xml', 'settings.gradle only'], why: 'Spring Boot reads application.properties / application.yml from the classpath root.' },
            { q: 'Which annotation asks Spring to inject a matching bean?', a: '@Autowired', wrong: ['@Entity', '@PathVariable', '@Table'], why: '@Autowired (or constructor injection) wires dependencies from the application context.' },
        ],
    },
    {
        id: 'rest-apis', name: 'REST APIs',
        aliases: ['rest apis', 'rest api', 'rest', 'restful', 'apis', 'api'],
        questions: [
            { q: 'Which HTTP method is normally used to create a new resource?', a: 'POST', wrong: ['GET', 'DELETE', 'HEAD'], why: 'POST submits data to a collection, creating a new resource.' },
            { q: 'Which status code means a resource was created successfully?', a: '201 Created', wrong: ['200 OK only', '204 No Content', '302 Found'], why: '201 is returned after a successful creation, ideally with a Location header.' },
            { q: 'Which status code means the requested resource was not found?', a: '404', wrong: ['401', '500', '304'], why: '404 Not Found: the server cannot find the resource at that URL.' },
            { q: 'REST stands for:', a: 'Representational State Transfer', wrong: ['Remote Server Transfer', 'Resource State Technology', 'Reliable Service Transport'], why: 'REST is an architectural style built on stateless, resource-oriented requests.' },
            { q: 'Which header tells the server the format of the request body?', a: 'Content-Type', wrong: ['Accept', 'Authorization', 'Cache-Control'], why: 'Content-Type describes the body being sent; Accept describes what the client wants back.' },
        ],
    },
    {
        id: 'sql', name: 'SQL',
        aliases: ['databases', 'database', 'mysql'],
        questions: [
            { q: 'Which clause filters rows before they are grouped?', a: 'WHERE', wrong: ['HAVING', 'ORDER BY', 'LIMIT'], why: 'WHERE filters individual rows; HAVING filters groups after GROUP BY.' },
            { q: 'Which join returns every row from the left table plus matching rows from the right?', a: 'LEFT JOIN', wrong: ['INNER JOIN', 'CROSS JOIN', 'SELF JOIN'], why: 'LEFT JOIN keeps unmatched left rows and fills the right side with NULLs.' },
            { q: 'Which keyword removes duplicate rows from a result?', a: 'DISTINCT', wrong: ['UNIQUE', 'GROUP', 'REMOVE'], why: 'SELECT DISTINCT returns each different row once.' },
            { q: 'Which expression counts all rows in a table?', a: 'COUNT(*)', wrong: ['SUM(*)', 'TOTAL(rows)', 'LENGTH(*)'], why: 'COUNT(*) counts rows regardless of NULLs.' },
            { q: 'Which statement changes existing rows?', a: 'UPDATE', wrong: ['INSERT', 'ALTER', 'SELECT'], why: 'UPDATE modifies column values in rows that match a condition.' },
        ],
    },
    {
        id: 'dsa', name: 'Data Structures & Algorithms',
        aliases: ['data structures and algorithms', 'data structures', 'algorithms', 'dsa'],
        questions: [
            { q: 'What is the time complexity of binary search on a sorted array?', a: 'O(log n)', wrong: ['O(n)', 'O(1)', 'O(n log n)'], why: 'Each step halves the search range.' },
            { q: 'Which data structure follows last-in, first-out (LIFO)?', a: 'Stack', wrong: ['Queue', 'Linked list', 'Heap'], why: 'A stack pushes and pops at the same end.' },
            { q: 'Which traversal uses a queue?', a: 'Breadth-first search', wrong: ['Depth-first search (recursive)', 'In-order traversal', 'Backtracking'], why: 'BFS visits nodes level by level using a queue.' },
            { q: 'What is the worst-case time complexity of quicksort?', a: 'O(n²)', wrong: ['O(n log n)', 'O(n)', 'O(log n)'], why: 'Consistently poor pivots lead to unbalanced partitions and quadratic time.' },
            { q: 'Which structure gives O(1) average lookup by key?', a: 'Hash table', wrong: ['Binary search tree', 'Linked list', 'Sorted array'], why: 'Hashing maps a key straight to its bucket.' },
        ],
    },
    {
        id: 'react', name: 'React',
        aliases: ['reactjs', 'react.js'],
        questions: [
            { q: 'Which hook adds state to a function component?', a: 'useState', wrong: ['useEffect', 'useRef', 'useMemo'], why: 'useState returns the current value and a setter for it.' },
            { q: 'Props in React are:', a: 'Read-only inputs passed from a parent component', wrong: ['Mutable state owned by the child', 'Global variables', 'Methods that only run on the server'], why: 'A component must not modify its own props.' },
            { q: 'Which hook runs side effects after rendering?', a: 'useEffect', wrong: ['useState', 'useContext', 'useReducer'], why: 'useEffect runs after render and is where subscriptions, fetches and timers belong.' },
            { q: 'Why do list items need a key prop?', a: 'It helps React identify which items changed, were added or removed', wrong: ['It sets the item’s CSS class', 'It encrypts the item', 'It is required by HTML'], why: 'Stable keys let React update only the items that changed.' },
            { q: 'JSX stands for:', a: 'JavaScript XML', wrong: ['JavaScript eXtension', 'Java Syntax Extension', 'JSON XML'], why: 'JSX is a syntax extension that lets you write markup inside JavaScript.' },
        ],
    },
    {
        id: 'git', name: 'Git',
        aliases: ['github', 'version control'],
        questions: [
            { q: 'Which command creates a new branch and switches to it?', a: 'git checkout -b <name>', wrong: ['git branch -d <name>', 'git merge <name>', 'git clone <name>'], why: 'git checkout -b (or git switch -c) creates and switches in one step.' },
            { q: 'Which command stages changes for the next commit?', a: 'git add', wrong: ['git push', 'git fetch', 'git stash pop'], why: 'git add moves changes into the staging area.' },
            { q: 'Which command downloads remote changes and merges them into your branch?', a: 'git pull', wrong: ['git fetch', 'git remote', 'git status'], why: 'git pull is a fetch followed by a merge (or rebase).' },
            { q: 'Which command shows the commit history?', a: 'git log', wrong: ['git diff', 'git show-branch only', 'git blame'], why: 'git log lists commits from newest to oldest.' },
            { q: 'Which command undoes the last commit but keeps its changes staged?', a: 'git reset --soft HEAD~1', wrong: ['git reset --hard HEAD~1', 'git revert --no-commit', 'git clean -fd'], why: '--soft moves HEAD back but leaves the index and working tree untouched.' },
        ],
    },
    // Not offered as suggestions: these are reached by adding a topic by name (or typing it in the message box).
    {
        id: 'javascript', name: 'JavaScript', extra: true,
        aliases: ['js', 'ecmascript', 'es6'],
        questions: [
            { q: 'Which keyword declares a block-scoped variable that can be reassigned?', a: 'let', wrong: ['var', 'const', 'static'], why: 'let is block-scoped and reassignable; var is function-scoped and const cannot be reassigned.' },
            { q: 'What does the === operator check?', a: 'Value and type, with no type conversion', wrong: ['Value only, converting types if needed', 'Whether both sides are objects', 'Whether both sides are defined'], why: '=== is strict equality: 1 === "1" is false, while 1 == "1" is true.' },
            { q: 'Which array method adds an element to the end?', a: 'push', wrong: ['pop', 'shift', 'unshift'], why: 'push appends; pop removes the last element, shift removes the first, unshift adds at the start.' },
            { q: 'What does typeof null return?', a: '"object"', wrong: ['"null"', '"undefined"', '"number"'], why: 'It is a long-standing quirk of the language: typeof null is "object".' },
            { q: 'What lets a function remember variables from the scope where it was created?', a: 'A closure', wrong: ['Hoisting', 'Currying', 'Debouncing'], why: 'A closure keeps access to its outer scope even after that scope has finished.' },
        ],
    },
    {
        id: 'python', name: 'Python', extra: true,
        aliases: ['python3'],
        questions: [
            { q: 'Which of these data types is immutable?', a: 'tuple', wrong: ['list', 'dict', 'set'], why: 'Tuples cannot be changed after creation; lists, dicts and sets can.' },
            { q: 'How do you start a single-line comment?', a: '#', wrong: ['//', '/*', '--'], why: 'Python comments start with #.' },
            { q: 'What does len([1, 2, 3]) return?', a: '3', wrong: ['2', '4', 'An error'], why: 'len returns the number of items in the list.' },
            { q: 'Which keyword defines a function?', a: 'def', wrong: ['function', 'fun', 'define'], why: 'Functions are defined with def name(parameters):.' },
            { q: 'What is the result of 7 // 2?', a: '3', wrong: ['3.5', '4', '2'], why: '// is floor division: 7 divided by 2 is 3.5, rounded down to 3.' },
        ],
    },
    {
        id: 'html-css', name: 'HTML & CSS', extra: true,
        aliases: ['html', 'css', 'html and css', 'html css', 'web basics'],
        questions: [
            { q: 'Which HTML tag creates a hyperlink?', a: '<a>', wrong: ['<link>', '<href>', '<url>'], why: 'The anchor element <a href="..."> creates a link.' },
            { q: 'Which CSS property changes the colour of text?', a: 'color', wrong: ['font-color', 'text-color', 'foreground'], why: 'color sets the foreground (text) colour.' },
            { q: 'What does justify-content control in a flex container?', a: 'Alignment along the main axis', wrong: ['Alignment along the cross axis only', 'The font alignment', 'The stacking order of items'], why: 'justify-content distributes items along the main axis; align-items handles the cross axis.' },
            { q: 'Which element sets the title shown in the browser tab?', a: '<title>', wrong: ['<header>', '<h1>', '<meta>'], why: '<title> inside <head> gives the document its title.' },
            { q: 'Which CSS unit is relative to the root element’s font size?', a: 'rem', wrong: ['px', 'pt', 'cm'], why: 'rem scales with the root font size; em scales with the parent element.' },
        ],
    },
    {
        id: 'docker', name: 'Docker', extra: true,
        aliases: ['containers', 'containerization', 'dockerfile'],
        questions: [
            { q: 'Which file describes how to build a Docker image?', a: 'Dockerfile', wrong: ['docker.config', 'package.json', 'pom.xml'], why: 'A Dockerfile lists the steps used to build an image.' },
            { q: 'Which command lists running containers?', a: 'docker ps', wrong: ['docker images', 'docker build', 'docker pull'], why: 'docker ps shows running containers (add -a to include stopped ones).' },
            { q: 'What is a container?', a: 'A running instance of an image', wrong: ['A virtual machine with its own kernel', 'A compressed source archive', 'A network switch'], why: 'Containers share the host kernel and run from an image.' },
            { q: 'Which command builds an image from a Dockerfile?', a: 'docker build', wrong: ['docker pull', 'docker exec', 'docker push'], why: 'docker build reads the Dockerfile and produces an image.' },
            { q: 'Docker Compose is used to:', a: 'Define and run multi-container applications', wrong: ['Compile Java code', 'Manage Git branches', 'Monitor CPU usage only'], why: 'A compose file describes several services that start together.' },
        ],
    },
    {
        id: 'microservices', name: 'Microservices', extra: true,
        aliases: ['microservice', 'micro services'],
        questions: [
            { q: 'A microservices architecture:', a: 'Splits an application into small, independently deployable services', wrong: ['Runs everything as one large deployable unit', 'Replicates a database across servers', 'Is a user-interface framework'], why: 'Each service owns a capability and can be built, deployed and scaled on its own.' },
            { q: 'Which pattern routes outside requests to the right service?', a: 'API Gateway', wrong: ['Singleton', 'Observer', 'DAO'], why: 'An API gateway is the single entry point that forwards calls to services.' },
            { q: 'How do microservices usually communicate?', a: 'Over the network, with REST calls or messaging', wrong: ['By sharing in-memory objects', 'Through a shared Java heap', 'Only through the file system'], why: 'Services are separate processes, so they talk over HTTP or message brokers.' },
            { q: 'What does a circuit breaker do?', a: 'Stops calls to a failing service to prevent cascading failures', wrong: ['Encrypts service traffic', 'Balances database load', 'Compresses responses'], why: 'After repeated failures it "opens" and fails fast, giving the service time to recover.' },
            { q: 'Service discovery lets services:', a: 'Find each other’s network locations dynamically', wrong: ['Share source code', 'Compile faster', 'Authenticate users'], why: 'A registry tracks where instances are running as they start and stop.' },
        ],
    },
    {
        id: 'testing', name: 'JUnit & Testing', extra: true,
        aliases: ['junit', 'testing', 'unit testing', 'unit tests', 'mockito'],
        questions: [
            { q: 'Which JUnit 5 annotation marks a test method?', a: '@Test', wrong: ['@Run', '@Check', '@Verify'], why: '@Test (from org.junit.jupiter.api) marks a method as a test.' },
            { q: 'What does a mock object do in a test?', a: 'Stands in for a real dependency', wrong: ['Runs the application in production', 'Generates SQL', 'Speeds up compilation'], why: 'Mocks isolate the unit under test from collaborators.' },
            { q: 'Which assertion checks that two values are equal?', a: 'assertEquals', wrong: ['assertNull', 'assertThrows', 'assertNotNull'], why: 'assertEquals(expected, actual) compares the two values.' },
            { q: 'Good unit tests are:', a: 'Fast and isolated from each other', wrong: ['Dependent on a live database', 'Run only in production', 'Dependent on running order'], why: 'Fast, independent tests are easy to run often and to trust.' },
            { q: 'Which JUnit 5 annotation runs before every test method?', a: '@BeforeEach', wrong: ['@BeforeAll', '@AfterEach', '@Setup'], why: '@BeforeEach runs before each test; @BeforeAll runs once for the class.' },
        ],
    },
    {
        id: 'hibernate', name: 'Hibernate & JPA', extra: true,
        aliases: ['hibernate', 'jpa', 'orm'],
        questions: [
            { q: 'JPA stands for:', a: 'Java Persistence API', wrong: ['Java Programming API', 'Joint Process Architecture', 'Java Platform Adapter'], why: 'JPA is the standard Java API for mapping objects to relational tables.' },
            { q: 'Which annotation marks a class as a database entity?', a: '@Entity', wrong: ['@Component', '@Controller', '@Bean'], why: '@Entity tells the persistence provider to map the class to a table.' },
            { q: 'Which annotation marks the primary key field?', a: '@Id', wrong: ['@Key', '@Primary', '@PK'], why: '@Id identifies the field that holds the entity’s primary key.' },
            { q: 'What does lazy loading mean?', a: 'Related data is fetched only when it is first accessed', wrong: ['All relations are loaded up front', 'Data is cached forever', 'Queries run on another thread'], why: 'It avoids loading associations you never use.' },
            { q: 'Which Spring Data interface gives you ready-made CRUD methods?', a: 'JpaRepository', wrong: ['DataSource', 'RestTemplate', 'ApplicationContext'], why: 'Extending JpaRepository provides save, findById, findAll, delete and more.' },
        ],
    },
    {
        id: 'linux', name: 'Linux', extra: true,
        aliases: ['unix', 'bash', 'shell', 'linux commands'],
        questions: [
            { q: 'Which command lists files in a directory?', a: 'ls', wrong: ['cd', 'pwd', 'cat'], why: 'ls lists directory contents.' },
            { q: 'Which command prints the current working directory?', a: 'pwd', wrong: ['ls', 'whoami', 'cd'], why: 'pwd stands for "print working directory".' },
            { q: 'Which command changes a file’s permissions?', a: 'chmod', wrong: ['chown', 'cp', 'mv'], why: 'chmod changes permissions; chown changes the owner.' },
            { q: 'Which command searches for text inside files?', a: 'grep', wrong: ['ping', 'tar', 'top'], why: 'grep prints lines that match a pattern.' },
            { q: 'Which command runs another command with superuser rights?', a: 'sudo', wrong: ['chmod', 'man', 'kill'], why: 'sudo runs a single command as root (or another user) after authentication.' },
        ],
    },
];

export const MOCK_MAX_QUESTIONS = 10;

/** The topics offered as one-click suggestions. The rest are reached by adding a topic by name. */
export const SUGGESTED_TOPICS = MOCK_TOPICS.filter((t) => !t.extra);
export const EXTRA_TOPICS = MOCK_TOPICS.filter((t) => t.extra);

const byId = (id) => MOCK_TOPICS.find((t) => t.id === id);
const shuffle = (list, random = Math.random) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Every phrase that can name a topic, longest first so "java collections" wins over "java". A bare "java" means
// both Java topics.
const PHRASES = [
    ...MOCK_TOPICS.flatMap((t) => [t.name.toLowerCase(), ...t.aliases].map((p) => [p, [t.id]])),
    ['java', ['java-collections', 'java-oop']],
].sort((a, b) => b[0].length - a[0].length);

const FILLER = /\b(please|i|want|to|practise|practice|mock|exam|test|me|on|about|topics?|questions?|the|a|an|for|with|in|of|some|my|give|need|start|take|like|would|and)\b/g;

/**
 * Reads free text such as "java collections and sql, kubernetes" into the topics we have questions for
 * (`ids`) and the leftover words we do not (`unknown`).
 */
export function matchTopics(text) {
    let rest = ` ${text.toLowerCase()} `;
    const ids = [];
    PHRASES.forEach(([phrase, topicIds]) => {
        const re = new RegExp(`(^|[^a-z0-9])${escapeRe(phrase)}(?![a-z0-9])`, 'g');
        if (re.test(rest)) {
            topicIds.forEach((id) => { if (!ids.includes(id)) ids.push(id); });
            rest = rest.replace(new RegExp(`(^|[^a-z0-9])${escapeRe(phrase)}(?![a-z0-9])`, 'g'), '$1 ');
        }
    });
    const unknown = rest
        .split(/[,;\n/+&]/)
        .map((s) => s.replace(FILLER, ' ').replace(/\s+/g, ' ').trim())
        .filter((s) => s.length > 1 && /[a-z]/.test(s));
    return { ids, unknown };
}

/**
 * Builds an exam from the chosen topics: questions are drawn round-robin from each topic (so every topic is
 * represented), capped at MOCK_MAX_QUESTIONS, and each question's options are shuffled.
 */
export function buildExam(topicIds, random = Math.random) {
    const pools = topicIds.map((id) => ({ topic: byId(id), left: shuffle(byId(id).questions, random) }));
    const questions = [];
    while (questions.length < MOCK_MAX_QUESTIONS && pools.some((p) => p.left.length)) {
        for (const p of pools) {
            if (questions.length >= MOCK_MAX_QUESTIONS) break;
            const q = p.left.shift();
            if (!q) continue;
            const options = shuffle([q.a, ...q.wrong], random);
            questions.push({ id: `${p.topic.id}-${questions.length}`, topicId: p.topic.id, topic: p.topic.name, text: q.q, options, answer: options.indexOf(q.a), why: q.why });
        }
    }
    return { topicIds, topics: topicIds.map((id) => byId(id).name), questions };
}

/** Marks an exam: totals, percentage, a per-topic breakdown and an overall verdict. */
export function gradeExam(exam, answers) {
    const total = exam.questions.length;
    const flags = exam.questions.map((q, i) => answers[i] === q.answer);
    const correct = flags.filter(Boolean).length;
    const percent = total ? Math.round((correct / total) * 100) : 0;
    const byTopic = exam.topics.map((name, k) => {
        const idxs = exam.questions.map((q, i) => (q.topicId === exam.topicIds[k] ? i : -1)).filter((i) => i >= 0);
        const right = idxs.filter((i) => flags[i]).length;
        return { topic: name, correct: right, total: idxs.length, percent: idxs.length ? Math.round((right / idxs.length) * 100) : 0 };
    });
    const verdict = percent >= 80 ? { label: 'Excellent', color: 'success' } : percent >= 60 ? { label: 'Good', color: 'info' } : { label: 'Needs practice', color: 'warning' };
    return { total, correct, incorrect: total - correct, percent, flags, byTopic, verdict };
}
