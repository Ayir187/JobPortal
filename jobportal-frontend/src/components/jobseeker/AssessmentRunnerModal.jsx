import { useState, useEffect, useMemo, useCallback } from 'react';
import { Clock, CheckCircle2, Award } from 'lucide-react';
import { Modal } from '../Modal';

export const ASSESSMENT_DURATION_MINUTES = 15;

const QUESTION_BANKS = {
  java: [
    {
      q: 'Which Java collection guarantees unique elements while preserving insertion order?',
      options: ['LinkedHashSet', 'HashMap', 'ArrayList', 'PriorityQueue'],
      correct: 0,
    },
    {
      q: 'What does the `final` keyword do when applied to a Java class?',
      options: [
        'Prevents any method from throwing exceptions',
        'Prevents the class from being subclassed',
        'Makes all fields automatically volatile',
        'Forces garbage collection after each call',
      ],
      correct: 1,
    },
    {
      q: 'Which JVM memory region stores class metadata and method definitions in Java 8+?',
      options: ['Young Generation', 'Metaspace', 'Thread Stack', 'Code Cache'],
      correct: 1,
    },
    {
      q: 'In Java Streams, which operation is terminal rather than intermediate?',
      options: ['filter()', 'map()', 'collect()', 'sorted()'],
      correct: 2,
    },
    {
      q: 'Why should `StringBuilder` be preferred over `+` concatenation inside loops?',
      options: [
        'It synchronizes every append across threads',
        'It avoids creating repeated immutable String objects on the heap',
        'It stores characters in off-heap native buffers only',
        'It converts strings directly to JSON',
      ],
      correct: 1,
    },
    {
      q: 'Which functional interface in `java.util.function` takes one argument and returns a boolean?',
      options: ['Supplier<T>', 'Consumer<T>', 'Predicate<T>', 'BiFunction<T,U,R>'],
      correct: 2,
    },
    {
      q: 'What is the purpose of `try-with-resources` in Java?',
      options: [
        'Automatically closes objects implementing AutoCloseable',
        'Retries failed database queries three times',
        'Converts checked exceptions into Errors',
        'Locks all static fields during execution',
      ],
      correct: 0,
    },
    {
      q: 'Which HTTP status code best represents a newly created resource in a REST controller?',
      options: ['200 OK', '201 Created', '204 No Content', '304 Not Modified'],
      correct: 1,
    },
    {
      q: 'In Spring Boot / JDBC, what prevents SQL injection when querying MySQL?',
      options: [
        'String concatenation with escape slashes',
        'Parameterized PreparedStatements with `?` placeholders',
        'Disabling database autocommit',
        'Encoding SQL statements in Base64',
      ],
      correct: 1,
    },
    {
      q: 'What happens when two unequal objects return the same `hashCode()` in a `HashMap`?',
      options: [
        'The second entry overwrites the first automatically',
        'A runtime exception is thrown immediately',
        'Both entries are stored in the same bucket and distinguished via `equals()`',
        'HashMap resizes to zero capacity',
      ],
      correct: 2,
    },
  ],
  python: [
    {
      q: 'Which Python data structure is immutable and can be used as a dictionary key?',
      options: ['list', 'set', 'tuple', 'dict'],
      correct: 2,
    },
    {
      q: 'What is the main benefit of Python generator functions using `yield`?',
      options: [
        'They compile to C++ binaries automatically',
        'They produce items lazily one at a time, saving memory',
        'They bypass the Global Interpreter Lock for CPU tasks',
        'They enforce strict static typing at runtime',
      ],
      correct: 1,
    },
    {
      q: 'Which built-in statement ensures a file handle is closed even if an exception occurs?',
      options: ['using open(...) as f:', 'with open(...) as f:', 'defer open(...)', 'try close(...)'],
      correct: 1,
    },
    {
      q: 'What is the average time complexity of looking up a key in a Python `dict`?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correct: 0,
    },
    {
      q: 'In Python, what does `*args` allow a function to accept?',
      options: [
        'Only keyword arguments',
        'A variable number of positional arguments as a tuple',
        'Type annotations at runtime',
        'Asynchronous coroutines only',
      ],
      correct: 1,
    },
    {
      q: 'Which library/module is part of Python’s standard library for JSON serialization?',
      options: ['pydantic', 'json', 'ujson', 'requests'],
      correct: 1,
    },
    {
      q: 'What is the difference between `is` and `==` in Python?',
      options: [
        '`is` checks object identity; `==` checks value equality',
        '`is` checks value equality; `==` checks memory address',
        'They are completely interchangeable',
        '`is` works only on numbers',
      ],
      correct: 0,
    },
    {
      q: 'Which virtual environment tool ships with Python 3 by default?',
      options: ['nvm', 'venv', 'cargo', 'composer'],
      correct: 1,
    },
    {
      q: 'How do you handle asynchronous I/O functions defined with `async def` in Python?',
      options: ['yield from', 'await', 'fork()', 'synchronized'],
      correct: 1,
    },
    {
      q: 'What does a list comprehension `[x * 2 for x in nums if x > 0]` produce?',
      options: [
        'A dictionary keyed by nums',
        'A new list with doubled positive values from nums',
        'A generator object that never terminates',
        'An in-place mutation returning None',
      ],
      correct: 1,
    },
  ],
  frontend: [
    {
      q: 'In React, what is the primary purpose of providing a stable `key` prop in `.map()` lists?',
      options: [
        'To encrypt component props in the DOM',
        'To help React reconcile inserted, reordered, and removed items accurately',
        'To automatically bind click handlers',
        'To trigger CSS keyframe animations',
      ],
      correct: 1,
    },
    {
      q: 'Which React hook returns a mutable ref object that persists across renders without triggering re-renders?',
      options: ['useState', 'useEffect', 'useRef', 'useReducer'],
      correct: 2,
    },
    {
      q: 'When sending `FormData` with `fetch()`, how should the `Content-Type` header be configured?',
      options: [
        'Set it explicitly to `application/json`',
        'Omit `Content-Type` so the browser automatically sets `multipart/form-data` with the boundary',
        'Set it to `text/plain`',
        'Pass the file size as the header value',
      ],
      correct: 1,
    },
    {
      q: 'What does `position: sticky; top: 0;` require on ancestor containers to work properly?',
      options: [
        'Ancestors must not clip scrolling with `overflow: hidden` unless they are the scroll container',
        'The parent must use `display: table`',
        'All siblings must use `float: left`',
        'The element must have `z-index: -1`',
      ],
      correct: 0,
    },
    {
      q: 'How should a React SPA attach JWT tokens to authenticated REST requests?',
      options: [
        'Append the secret key in the URL hash',
        'Send `Authorization: Bearer <token>` in request headers',
        'Store the plaintext password in `document.title`',
        'Pass credentials in `GET` query params',
      ],
      correct: 1,
    },
    {
      q: 'Which CSS property ensures an icon button inside a relative input wrapper stays vertically centered?',
      options: [
        '`top: 50%; transform: translateY(-50%);`',
        '`margin-top: 100%;`',
        '`float: right;`',
        '`vertical-align: baseline;`',
      ],
      correct: 0,
    },
    {
      q: 'Why is `AbortController` useful inside `useEffect` fetch calls?',
      options: [
        'It caches responses in IndexedDB',
        'It cancels in-flight requests on unmount or timeout to avoid stale state updates',
        'It converts REST APIs into WebSockets',
        'It bypasses CORS preflight checks',
      ],
      correct: 1,
    },
    {
      q: 'Which ARIA/HTML practice best improves keyboard accessibility for custom icon-only buttons?',
      options: [
        'Using `<div>` instead of `<button>`',
        'Providing a descriptive `aria-label` on `<button type="button">`',
        'Removing focus outlines with `outline: none` and no replacement',
        'Using `tabIndex="-1"` on every button',
      ],
      correct: 1,
    },
    {
      q: 'In JavaScript, what does `Promise.allSettled()` return compared to `Promise.all()`?',
      options: [
        'It rejects immediately on the first error',
        'It waits for all promises and reports each status (`fulfilled` or `rejected`)',
        'It runs promises sequentially one by one',
        'It retries rejected promises automatically',
      ],
      correct: 1,
    },
    {
      q: 'Which Vite environment variable prefix exposes config values to client-side `import.meta.env`?',
      options: ['REACT_APP_', 'PUBLIC_', 'VITE_', 'NEXT_PUBLIC_'],
      correct: 2,
    },
  ],
  data: [
    {
      q: 'Which SQL clause filters rows *after* `GROUP BY` aggregation has been computed?',
      options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
      correct: 1,
    },
    {
      q: 'What is the difference between `LEFT JOIN` and `INNER JOIN` in MySQL?',
      options: [
        '`LEFT JOIN` returns all rows from the left table even when no match exists on the right',
        '`INNER JOIN` preserves unmatched rows from both tables',
        '`LEFT JOIN` can only join primary keys',
        '`INNER JOIN` sorts results descending automatically',
      ],
      correct: 0,
    },
    {
      q: 'Which MySQL 8 indexing strategy best accelerates queries filtering on `(status, category_id, posted_date)`?',
      options: [
        'A composite B-Tree index on `(status, category_id, posted_date)`',
        'Dropping all foreign keys',
        'Converting numeric columns to TEXT',
        'Adding random UUID triggers',
      ],
      correct: 0,
    },
    {
      q: 'Which window function assigns consecutive ranks without gaps when ties occur?',
      options: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'NTILE()'],
      correct: 2,
    },
    {
      q: 'In machine learning, what does high variance (overfitting) typically look like?',
      options: [
        'Poor accuracy on both training and validation sets',
        'Very high training accuracy but significantly lower validation/test accuracy',
        'Identical loss on train and test splits',
        'Zero feature weights after training',
      ],
      correct: 1,
    },
    {
      q: 'Which evaluation metric is most informative on a heavily imbalanced binary classification dataset?',
      options: ['Raw Accuracy', 'Precision-Recall / F1 Score', 'Mean Squared Error', 'R-Squared'],
      correct: 1,
    },
    {
      q: 'What does `COALESCE(a, b, 0)` return in SQL?',
      options: [
        'The sum of a, b, and 0',
        'The first non-NULL expression in the argument list',
        'Always 0 if `a` is an integer',
        'A boolean indicating whether `a` equals `b`',
      ],
      correct: 1,
    },
    {
      q: 'Why do analysts split time-series forecasting data chronologically instead of randomly?',
      options: [
        'To prevent future data leakage into training windows',
        'Because SQL cannot shuffle rows',
        'To increase training set variance artificially',
        'To remove seasonality completely',
      ],
      correct: 0,
    },
    {
      q: 'Which SQL keyword prevents duplicate rows in a result set?',
      options: ['UNIQUE', 'DISTINCT', 'FILTER', 'TOP'],
      correct: 1,
    },
    {
      q: 'In A/B testing, what does a p-value below the chosen significance level (e.g. 0.05) indicate?',
      options: [
        'The null hypothesis is proven true',
        'The observed difference is unlikely under the null hypothesis alone',
        'The sample size was too small to analyze',
        'Both variants performed identically',
      ],
      correct: 1,
    },
  ],
  cloud: [
    {
      q: 'In Kubernetes, what is the smallest deployable unit of computing that can run one or more tightly coupled containers?',
      options: ['Node', 'Pod', 'Ingress', 'ConfigMap'],
      correct: 1,
    },
    {
      q: 'Which Dockerfile instruction defines the command executed when a container starts?',
      options: ['RUN', 'COPY', 'CMD', 'EXPOSE'],
      correct: 2,
    },
    {
      q: 'What is the primary advantage of Infrastructure as Code (IaC) tools like Terraform?',
      options: [
        'Manual click-ops provisioning in cloud consoles',
        'Version-controlled, repeatable, and declarative infrastructure provisioning',
        'Eliminating the need for networking',
        'Running databases without backups',
      ],
      correct: 1,
    },
    {
      q: 'In Kubernetes, what is the difference between a `livenessProbe` and a `readinessProbe`?',
      options: [
        'Liveness restarts unhealthy containers; readiness controls whether traffic is routed to the Pod',
        'Readiness deletes the cluster; liveness scales replicas',
        'Both perform the exact same action',
        'Liveness only checks DNS records',
      ],
      correct: 0,
    },
    {
      q: 'Which AWS/cloud networking component controls inbound and outbound traffic at the instance/ENI level statefully?',
      options: ['Route 53', 'Security Group', 'S3 Bucket Policy', 'CloudTrail'],
      correct: 1,
    },
    {
      q: 'What does a CI/CD pipeline’s blue-green deployment strategy achieve?',
      options: [
        'Zero-downtime releases with fast rollback by switching traffic between two identical environments',
        'Deleting production data before deploying',
        'Deploying only on weekends',
        'Running all containers as root',
      ],
      correct: 0,
    },
    {
      q: 'Which three pillars are commonly paired for cloud observability?',
      options: [
        'Logs, Metrics, and Distributed Traces',
        'HTML, CSS, and JavaScript',
        'DNS, DHCP, and ARP',
        'Git, Docker, and Vim',
      ],
      correct: 0,
    },
    {
      q: 'Why should container images use multi-stage Docker builds?',
      options: [
        'To include compilers and build caches inside production images',
        'To minimize final production image size and reduce attack surface',
        'To disable layer caching completely',
        'To avoid writing a `.dockerignore` file',
      ],
      correct: 1,
    },
    {
      q: 'What is the purpose of an Ingress controller in Kubernetes?',
      options: [
        'Scheduling Pods onto physical disks',
        'Managing external HTTP/HTTPS routing, TLS termination, and virtual hosts into cluster Services',
        'Encrypting etcd backups',
        'Compiling Helm charts into Go binaries',
      ],
      correct: 1,
    },
    {
      q: 'Which principle limits blast radius when configuring IAM roles for cloud services?',
      options: [
        'Granting AdministratorAccess to all microservices',
        'Principle of Least Privilege',
        'Sharing one root access key across teams',
        'Disabling MFA for service accounts',
      ],
      correct: 1,
    },
  ],
  design: [
    {
      q: 'Under WCAG AA guidelines, what is the minimum contrast ratio for normal body text?',
      options: ['2.0 : 1', '3.0 : 1', '4.5 : 1', '7.5 : 1'],
      correct: 2,
    },
    {
      q: 'What is the main benefit of semantic design tokens (e.g., `surface-card`, `text-primary`) over raw hex codes?',
      options: [
        'They allow consistent theming, maintenance, and accessible contrast mapping across components',
        'They reduce image file sizes automatically',
        'They prevent browsers from rendering custom fonts',
        'They replace HTML semantics',
      ],
      correct: 0,
    },
    {
      q: 'In UX research, when are moderated usability tests most valuable?',
      options: [
        'When observing where users hesitate, misunderstand labels, or struggle with task flows',
        'Only after launching to 100% of users with no prototypes',
        'To measure server CPU utilization',
        'Instead of writing release notes',
      ],
      correct: 0,
    },
    {
      q: 'Why is clear visual hierarchy important on job cards and dashboards?',
      options: [
        'It lets users scan key decisions (role, company, salary, action) effortlessly',
        'It makes every element the exact same font size and weight',
        'It hides primary actions behind hover menus',
        'It removes whitespace between sections',
      ],
      correct: 0,
    },
    {
      q: 'What does `prefers-reduced-motion: reduce` allow UI engineers and designers to respect?',
      options: [
        'Users who experience discomfort from continuous parallax or motion effects',
        'Dark mode color palettes only',
        'Printer-only stylesheets',
        'Slow network connections',
      ],
      correct: 0,
    },
    {
      q: 'In Figma / component libraries, what is the purpose of Auto Layout?',
      options: [
        'Building responsive frames that adapt cleanly to dynamic text lengths and spacing rules',
        'Exporting raw SQL schemas',
        'Compressing SVG paths',
        'Generating JWT tokens',
      ],
      correct: 0,
    },
    {
      q: 'Which research method uncovers *why* users abandon a multi-step application form?',
      options: [
        'Combining funnel analytics with contextual user interviews / session observation',
        'Counting total CSS classes',
        'Changing button border radius randomly',
        'Removing form validation messages',
      ],
      correct: 0,
    },
    {
      q: 'What makes an interactive modal accessible for keyboard-only users?',
      options: [
        'Visible focus rings, Escape-to-close support, and clear labeling',
        'Disabling the Tab key while open',
        'Using click-only `<div>` close icons with no aria-label',
        'Rendering the modal underneath the sticky header',
      ],
      correct: 0,
    },
    {
      q: 'What is progressive disclosure in product design?',
      options: [
        'Showing essential controls upfront while revealing secondary details in drawers or modals on demand',
        'Displaying every database column in a single dense table',
        'Auto-playing video backgrounds on forms',
        'Removing confirmation feedback after actions',
      ],
      correct: 0,
    },
    {
      q: 'Why should interactive states (default, hover, focus, disabled) be explicitly designed?',
      options: [
        'They communicate affordance, system status, and prevent accidental clicks',
        'They are only needed for mobile screens',
        'They slow down rendering performance',
        'They replace form labels',
      ],
      correct: 0,
    },
  ],
  security: [
    {
      q: 'Which vulnerability occurs when untrusted user input is concatenated directly into a database query?',
      options: ['Cross-Site Request Forgery', 'SQL Injection (SQLi)', 'Clickjacking', 'DNS Spoofing'],
      correct: 1,
    },
    {
      q: 'Why should passwords be hashed with a salted slow algorithm like `bcrypt` or `Argon2` rather than `SHA-256` alone?',
      options: [
        'Slow, salted adaptive hashes resist rainbow tables and brute-force GPU cracking',
        'SHA-256 cannot hash strings longer than 8 characters',
        'bcrypt allows passwords to be decrypted back to plaintext',
        'SHA-256 only works on integers',
      ],
      correct: 0,
    },
    {
      q: 'What is the core principle of a Zero-Trust security architecture?',
      options: [
        'Trust every device once inside the corporate VPN',
        'Never trust implicitly; continuously verify identity, device posture, and least-privilege access',
        'Disable TLS inside internal VPCs',
        'Share admin credentials via email',
      ],
      correct: 1,
    },
    {
      q: 'In a SOC analyst workflow, what is the primary goal of alert triage?',
      options: [
        'Distinguishing true-positive security incidents from benign false positives and prioritizing response',
        'Deleting all SIEM logs every morning',
        'Turning off firewall rules during peak hours',
        'Granting temporary root access to guests',
      ],
      correct: 0,
    },
    {
      q: 'Which HTTP response header helps mitigate Cross-Site Scripting (XSS) by restricting allowed script sources?',
      options: ['Content-Security-Policy (CSP)', 'Cache-Control', 'ETag', 'Accept-Ranges'],
      correct: 0,
    },
    {
      q: 'What does an `HttpOnly` cookie flag protect against?',
      options: [
        'Accessing the cookie via client-side `document.cookie` JavaScript',
        'Sending the cookie over HTTPS',
        'Server-side session expiration',
        'TLS handshake negotiation',
      ],
      correct: 0,
    },
    {
      q: 'Why is validating uploaded file extensions and sizes on the server critical even when the frontend validates `<input accept="...">`?',
      options: [
        'Client-side checks can be bypassed directly via HTTP requests',
        'Browsers ignore `accept` attributes on Windows',
        'MySQL requires server-side MIME conversion',
        'Multer only runs in the browser',
      ],
      correct: 0,
    },
    {
      q: 'Which port is used by default for HTTPS encrypted web traffic?',
      options: ['22', '80', '443', '3306'],
      correct: 2,
    },
    {
      q: 'What is the difference between authentication (AuthN) and authorization (AuthZ)?',
      options: [
        'AuthN verifies who a user is; AuthZ determines what resources/actions they are permitted to access',
        'AuthZ verifies passwords; AuthN manages TLS certificates',
        'They are identical terms',
        'AuthN only applies to API keys',
      ],
      correct: 0,
    },
    {
      q: 'What does SIEM stand for in security operations?',
      options: [
        'Security Information and Event Management',
        'System Integrity and Encryption Module',
        'Secure Internet Endpoint Monitor',
        'Serverless Identity Execution Manager',
      ],
      correct: 0,
    },
  ],
  hr: [
    {
      q: 'What is the main advantage of structured behavioral interviews with a consistent rubric?',
      options: [
        'Reduces interviewer bias and improves comparability across candidates',
        'Eliminates the need for job descriptions',
        'Allows each interviewer to ask completely unrelated questions',
        'Shortens onboarding documentation only',
      ],
      correct: 0,
    },
    {
      q: 'Which recruitment metric measures the calendar days from job requisition approval to offer acceptance?',
      options: ['Offer Acceptance Rate', 'Time to Hire', 'Cost per Click', 'Attrition Rate'],
      correct: 1,
    },
    {
      q: 'When extending a formal job offer, why should an expiry date and joining date be clearly documented?',
      options: [
        'Sets clear expectations for candidate decisions and team onboarding capacity',
        'Prevents candidates from reading compensation details',
        'Automatically closes all other company roles',
        'Replaces employment contracts',
      ],
      correct: 0,
    },
    {
      q: 'What does a high "Quality of Hire" indicator typically combine?',
      options: [
        'New-hire performance, ramp-up speed, retention, and hiring manager satisfaction',
        'Only the number of resumes received',
        'Average email length sent by recruiters',
        'Number of job boards used',
      ],
      correct: 0,
    },
    {
      q: 'Which practice improves candidate experience during multi-stage hiring?',
      options: [
        'Transparent stage updates, timely feedback, and clear interview preparation details',
        'Leaving candidates without updates for several weeks',
        'Requiring five unscheduled phone calls',
        'Hiding role compensation until onboarding day',
      ],
      correct: 0,
    },
    {
      q: 'In workforce planning, what is the purpose of a skills gap analysis?',
      options: [
        'Identifying capabilities the organization needs versus current team strengths to guide hiring or upskilling',
        'Calculating office utility bills',
        'Archiving old payroll receipts',
        'Replacing annual reviews',
      ],
      correct: 0,
    },
    {
      q: 'What does STAR stand for when evaluating behavioral interview answers?',
      options: [
        'Situation, Task, Action, Result',
        'Strategy, Timeline, Alignment, Review',
        'Skill, Training, Assessment, Role',
        'Summary, Target, Audit, Report',
      ],
      correct: 0,
    },
    {
      q: 'Why is tracking offer decline reasons valuable for talent teams?',
      options: [
        'Highlights compensation competitiveness, role clarity, or process friction issues',
        'Determines server bandwidth limits',
        'Replaces candidate background checks',
        'Automatically increases recruiter quotas',
      ],
      correct: 0,
    },
    {
      q: 'In stakeholder management, what keeps hiring managers and recruiters aligned after intake?',
      options: [
        'Regular calibration reviews on early candidate profiles and pipeline conversion',
        'Waiting until the job closes to share candidate resumes',
        'Changing requirements mid-offer without notice',
        'Skipping interview scorecards',
      ],
      correct: 0,
    },
    {
      q: 'Which KPI measures the percentage of extended offers that candidates formally accept?',
      options: ['Offer Acceptance Rate', 'Sourcing Ratio', 'Application Drop-off', 'Retention Index'],
      correct: 0,
    },
  ],
};

export function getQuestionsForAssessment(assessment) {
  if (!assessment) return [];
  const text = `${assessment.assessment_title || ''} ${assessment.description || ''} ${assessment.assessment_type || ''}`.toLowerCase();

  if (text.includes('java')) return QUESTION_BANKS.java;
  if (text.includes('python')) return QUESTION_BANKS.python;
  if (text.includes('frontend') || text.includes('react') || text.includes('ui engineering') || text.includes('javascript')) {
    return QUESTION_BANKS.frontend;
  }
  if (
    text.includes('data') ||
    text.includes('sql') ||
    text.includes('machine learning') ||
    text.includes('forecasting') ||
    text.includes('business analysis') ||
    text.includes('product analysis')
  ) {
    return QUESTION_BANKS.data;
  }
  if (text.includes('cloud') || text.includes('devops') || text.includes('kubernetes') || text.includes('docker') || text.includes('aws')) {
    return QUESTION_BANKS.cloud;
  }
  if (text.includes('design') || text.includes('ux') || text.includes('ui')) {
    return QUESTION_BANKS.design;
  }
  if (text.includes('security') || text.includes('soc') || text.includes('cyber')) {
    return QUESTION_BANKS.security;
  }
  if (text.includes('hr') || text.includes('aptitude') || text.includes('human resource')) {
    return QUESTION_BANKS.hr;
  }
  return QUESTION_BANKS.frontend;
}

export default function AssessmentRunnerModal({ assessment, onClose, onSubmitScore }) {
  const questions = useMemo(() => getQuestionsForAssessment(assessment), [assessment]);
  const [secondsLeft, setSecondsLeft] = useState(ASSESSMENT_DURATION_MINUTES * 60);
  const [answers, setAnswers] = useState({});
  const [submittedResult, setSubmittedResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const submitEvaluation = useCallback(
    async (currentAnswers) => {
      if (!assessment || submitting || submittedResult !== null) return;
      setSubmitting(true);
      try {
        let correctCount = 0;
        questions.forEach((item, idx) => {
          if (currentAnswers[idx] === item.correct) correctCount += 1;
        });
        const totalQuestions = questions.length || 10;
        const calculated = Math.round((correctCount / totalQuestions) * 100);
        setSubmittedResult({ score: calculated, correctCount, totalQuestions });
        await onSubmitScore(assessment.assessment_id, calculated, {
          correctCount,
          totalQuestions,
        });
      } finally {
        setSubmitting(false);
      }
    },
    [assessment, questions, onSubmitScore, submitting, submittedResult]
  );

  useEffect(() => {
    if (!assessment) return;
    setSecondsLeft(ASSESSMENT_DURATION_MINUTES * 60);
    setAnswers({});
    setSubmittedResult(null);
    setSubmitting(false);
  }, [assessment]);

  useEffect(() => {
    if (!assessment || submittedResult !== null) return;
    if (secondsLeft <= 0) {
      submitEvaluation(answers);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [assessment, submittedResult, secondsLeft, answers, submitEvaluation]);

  if (!assessment) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const answeredCount = Object.keys(answers).length;

  const handleFinish = async (e) => {
    e.preventDefault();
    await submitEvaluation(answers);
  };

  return (
    <Modal
      open={Boolean(assessment)}
      onClose={onClose}
      title={assessment.assessment_title}
      subtitle={`${assessment.assessment_type} • ${questions.length} Questions • ${ASSESSMENT_DURATION_MINUTES} mins • Pass: ${assessment.passing_marks}/${assessment.total_marks}`}
      maxWidth="max-w-2xl"
    >
      {submittedResult !== null ? (
        <div className="space-y-4 py-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#879078]/20 text-[#879078]">
            <Award className="h-7 w-7" />
          </div>
          <h4 className="font-editorial text-2xl font-semibold text-[#41261E]">
            Assessment Submitted
          </h4>
          <p className="text-sm text-[#59483E]">
            You answered{' '}
            <strong className="text-[#41261E]">
              {submittedResult.correctCount} / {submittedResult.totalQuestions}
            </strong>{' '}
            questions correctly. Your recorded score is{' '}
            <strong className="text-[#41261E]">
              {submittedResult.score} / {assessment.total_marks} ({submittedResult.score}%)
            </strong>
            .
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#926142] px-6 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
          >
            Back to Assessments
          </button>
        </div>
      ) : (
        <form onSubmit={handleFinish} className="space-y-5">
          {/* Timer Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4D5C7] bg-[#EDE2D6]/60 px-4 py-3">
            <div>
              <p className="text-xs font-medium text-[#59483E]">
                {assessment.description}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-[#926142]">
                Answered {answeredCount} of {questions.length} questions
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFFDF9] px-3 py-1 font-mono text-sm font-bold text-[#926142] ring-1 ring-[#E4D5C7]">
              <Clock className="h-4 w-4" />
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
          </div>

          {/* Interactive 10-Question Assessment Prompts */}
          <div className="space-y-4">
            {questions.map((item, qIdx) => (
              <div
                key={qIdx}
                className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] p-4"
              >
                <p className="text-sm font-semibold text-[#41261E]">
                  {qIdx + 1}. {item.q}
                </p>
                <div className="mt-3 space-y-2">
                  {item.options.map((opt, optIdx) => (
                    <label
                      key={optIdx}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition ${
                        answers[qIdx] === optIdx
                          ? 'border-[#926142] bg-[#EDE2D6]/60 font-medium text-[#41261E]'
                          : 'border-[#E4D5C7] bg-[#F7F1E9]/45 text-[#59483E] hover:border-[#BE8352]'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${qIdx}`}
                        checked={answers[qIdx] === optIdx}
                        onChange={() =>
                          setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                        }
                        className="accent-[#926142]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E4D5C7] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E4D5C7] px-4 py-2 text-sm font-semibold text-[#59483E]"
            >
              Save & Exit
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#926142] px-5 py-2 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C] disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit Assessment'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
