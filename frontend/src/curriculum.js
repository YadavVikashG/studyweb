const lesson = (id, title, topic, objective, explanation, example, exercise, selfCheck) => ({
  id, title, topic, objective, explanation, example, exercise, selfCheck,
});

const RAW_PHASES = [
  {
    id: "java",
    title: "Java foundations",
    range: "DAYS 01—08",
    color: "violet",
    description: "Learn to think in code and build a strong Java base.",
    lessons: [
      lesson("java-basics", "Your first Java program", "JDK, JVM, source code and variables",
        "Explain how Java code runs and print useful output.",
        `Imagine the computer is a very fast helper that follows exact instructions. A Java program is a set of instructions we write in a file ending in .java. The JDK is the toolbox used to build the program. The compiler translates our Java into bytecode, and the JVM is the engine that runs that bytecode. A variable is like a labeled box that holds one value; a String box holds words.

Java starts at the main method. In this example, goal is the box's label and "Software developer" is what is inside it. println means "show this on the screen, then move to a new line."`,
        'class Main {\n  public static void main(String[] args) {\n    String goal = "Software developer";\n    System.out.println(goal);\n  }\n}',
        "Create a Main class that prints your name, current role and one IT career goal on separate lines.",
        "The file name must be Main.java for this public class. The program starts in main; println prints one line."),
      lesson("java-control-flow", "Make decisions with code", "Conditions, boolean logic and loops",
        "Choose a result with if/else and repeat work with a loop.",
        `A computer cannot guess what you mean, so we give it a rule. A condition is a question with a true or false answer, like "Is the score at least 70?" An if/else is like choosing one road at a fork: follow the first road when the answer is true, otherwise follow the second.

A loop tells the computer to repeat a small job. Here, day begins at 1, then becomes 2 and 3. After day becomes 4, day <= 3 is false, so the loop stops. The symbols <= mean "less than or equal to."`,
        "int score = 72;\nif (score >= 70) {\n  System.out.println(\"Pass\");\n} else {\n  System.out.println(\"Revise\");\n}\nfor (int day = 1; day <= 3; day++) {\n  System.out.println(day);\n}",
        "Write a loop that prints 1 through 10, then print whether each number is even or odd.",
        "The pass branch runs for 72. Use number % 2 == 0 for even; make sure your loop includes 10."),
      lesson("java-methods", "Write reusable methods", "Parameters, return values and scope",
        "Move a repeated calculation into a method with a clear input and output.",
        `A method is like a tiny machine that does one named job. You give it inputs, it follows instructions, and it can hand back an answer. The inputs written in the parentheses are called parameters. The return type tells us what kind of answer comes back.

totalWithTax receives a price and a tax rate. If the price is 100 and the tax rate is 0.18, it calculates 100 × 1.18 and returns 118. Keeping one job inside a method makes it easier to reuse and check.`,
        "static double totalWithTax(double price, double taxRate) {\n  return price * (1 + taxRate);\n}\n// totalWithTax(100, 0.18) returns 118.0",
        "Create a method called isEligible that accepts an attendance percentage and returns true when it is at least 75.",
        "Use boolean as the return type, accept a numeric parameter, and compare it with 75. Do not print from inside the method."),
      lesson("java-arrays", "Work with arrays and strings", "Indexing, traversal and immutable strings",
        "Store a group of values and calculate a result by traversing them.",
        `An array is like a row of numbered lockers. Each locker holds one value, and all values have the same type. Java starts counting locker numbers at 0, so a row with three values uses positions 0, 1 and 2. That is why the last position is length - 1.

The loop visits every score and adds it to total. Then the program divides the total by the number of scores. A String is a piece of text. Java does not change a String in place; operations make a new String instead, which helps avoid surprising changes.`,
        "int[] scores = {80, 72, 91};\nint total = 0;\nfor (int score : scores) {\n  total += score;\n}\nSystem.out.println(total / scores.length);",
        "Given five inspection readings, find the smallest value and count how many readings are below the acceptable limit.",
        "Visit each item once. Start the minimum with the first reading, and update it only when a smaller value is found."),
      lesson("java-oop", "Model work with objects", "Classes, objects, encapsulation and constructors",
        "Represent a real-world item with protected state and meaningful behavior.",
        `A class is a blueprint, like a drawing for making a toy car. An object is one real car made from that drawing. A class can describe what the object knows (fields) and what it can do (methods).

The Part constructor runs when a new Part is made and fills in its code and quantity. private means other code cannot change a field directly. A method such as getQuantity lets other code ask for a value safely.`,
        "class Part {\n  private final String code;\n  private int quantity;\n  Part(String code, int quantity) {\n    this.code = code; this.quantity = quantity;\n  }\n  int getQuantity() { return quantity; }\n}",
        "Design a WorkOrder class with a private order number, status and a method that marks the order complete.",
        "Fields should be private. A method should change status only when its rules allow it; avoid public fields."),
      lesson("java-exceptions", "Handle errors deliberately", "Exceptions, validation and resource cleanup",
        "Distinguish invalid input from unexpected failures and handle each clearly.",
        `People can type unexpected things, such as the word "many" where a number is needed. An exception is Java's way of saying that an operation could not continue as expected. Integer.parseInt tries to turn text into a whole number; letters make it fail.

The catch block handles that specific problem and gives a helpful message. A negative number is different: it is a valid number, but not a valid quantity, so we check it separately. Tell users what to fix instead of hiding every error.`,
        "try {\n  int quantity = Integer.parseInt(input);\n  if (quantity < 0) throw new IllegalArgumentException(\"Quantity cannot be negative\");\n} catch (NumberFormatException ex) {\n  System.out.println(\"Enter a whole number\");\n}",
        "Read a quantity from text. Show one useful message for non-numeric input and reject negative quantities.",
        "NumberFormatException means parsing failed; negative values parse successfully, so check the value separately."),
      lesson("java-collections", "Choose the right collection", "List, Set, Map and generics",
        "Select a collection based on whether order, uniqueness or key lookup matters.",
        `Collections are containers for groups of things. A List is like a shopping list: order matters and the same item may appear twice. A Set is like a guest list that allows each name only once. A Map is like a labeled cupboard: look up a key, such as a part code, to find its value, such as its quantity.

Map<String, Integer> tells Java that keys are words and values are whole numbers. getOrDefault means "give me the saved quantity, or give me zero if this part is not in the cupboard."`,
        "Map<String, Integer> stock = new HashMap<>();\nstock.put(\"WIRE-01\", 24);\nint available = stock.getOrDefault(\"WIRE-01\", 0);",
        "Store part codes and quantities. Add three parts, update one quantity, then report a missing part as zero.",
        "A Map is a natural fit for code-to-quantity lookup; getOrDefault avoids a null result for missing keys."),
      lesson("java-review", "Java checkpoint: build a quality report", "Combine variables, loops, methods and collections",
        "Use the Java fundamentals together in a small program.",
        `A useful report is like a short recipe: collect the readings, calculate the answers, and then show the results. Keeping those steps separate makes it easier to find a mistake. For example, one method could count the readings, another could find the smallest, and another could print the report.

The sample has four readings: 12, 9, 15 and 7. The filter keeps only values below 10, which are 9 and 7, so the reject count is 2. Think about the empty-list case too: there is no average if there are no readings.`,
        "List<Integer> readings = List.of(12, 9, 15, 7);\nlong rejects = readings.stream().filter(value -> value < 10).count();\nSystem.out.println(\"Rejects: \" + rejects);",
        "Build a console report for inspection readings: print the count, average, minimum, and number below a chosen limit.",
        "Test an empty list, one reading, and a reading exactly equal to the limit. State whether equality is accepted."),
    ],
  },
  {
    id: "web",
    title: "Web fundamentals",
    range: "DAYS 09—16",
    color: "blue",
    description: "Create accessible pages and understand how a browser works.",
    lessons: [
      lesson("html-css", "Structure a page with HTML", "Semantic elements, forms and accessibility",
        "Create a meaningful page structure that works with keyboards and assistive tools.",
        `HTML is the skeleton of a web page. It tells the browser what each piece means: this is the main content, this is a heading, this is a form, and this is a button. It is a little like putting clear labels on drawers so everyone knows what belongs where.

The label says "Part code" and its for value matches the input's id, so clicking the words focuses the box. required tells the browser not to accept an empty box. A real button should describe the action it performs.`,
        '<main>\n  <h1>Quality report</h1>\n  <form>\n    <label for="part">Part code</label>\n    <input id="part" name="part" required>\n    <button>Save report</button>\n  </form>\n</main>',
        "Create an inspection form with a part code, inspection date, pass/fail choice and a submit button. Label every control.",
        "Clicking a label should focus its input. Use a fieldset and legend if you group related radio choices."),
      lesson("css-foundations", "Style with CSS", "Selectors, box model, spacing and typography",
        "Use a small set of consistent styles to make content readable.",
        `CSS is the set of clothes and decorations for the HTML skeleton. A selector chooses which pieces to style. For example, .card selects elements with the card class. A CSS rule can change their color, size, spacing or shape.

Every box has content, padding (space inside), a border, and margin (space outside). border-box makes the width include the padding and border, so a card set to 300 pixels stays 300 pixels wide. A clear focus style helps keyboard users see which control is selected.`,
        "*, *::before, *::after { box-sizing: border-box; }\n.card { padding: 1.25rem; border: 1px solid #e5e7eb; border-radius: 12px; }",
        "Style yesterday's form as a readable card. Add a visible focus style and keep text contrast strong.",
        "Use :focus-visible for keyboard focus. A border and background that differ only slightly may be hard to see."),
      lesson("responsive-tailwind", "Make layouts responsive", "Flexbox, grid and mobile-first design",
        "Build one layout that adapts to phone, tablet and desktop widths.",
        `A responsive page rearranges itself to fit the screen, like a lunchbox that packs items differently when it is small. Start with a phone-sized screen, where there is room for one card in each row. When the screen is wider than 720 pixels, the example places three cards in a row.

Grid is useful for rows and columns. Flexbox is useful for lining items up in one direction. minmax(0, 1fr) lets a column share space and shrink instead of pushing the page sideways.`,
        ".cards { display: grid; grid-template-columns: 1fr; gap: 1rem; }\n@media (min-width: 720px) {\n  .cards { grid-template-columns: repeat(3, 1fr); }\n}",
        "Show quality-summary cards in one column on mobile and three columns on a wide screen. Test at 360px and 1280px.",
        "Avoid fixed widths that force horizontal scrolling. Let cards shrink with minmax(0, 1fr)."),
      lesson("javascript", "Add logic with JavaScript", "Variables, types, functions and conditionals",
        "Write a pure function that converts input into a useful result.",
        `JavaScript gives a web page the ability to make decisions and respond to people. A variable is a named place to keep a value. const means this name will keep pointing to the same value. A function is a small named job that can receive information and return an answer.

isAccepted receives a reading and a limit. The >= sign asks whether the reading is greater than or equal to the limit. The answer is true or false. === checks that two values are equal without quietly changing one type into another.`,
        "const isAccepted = (reading, limit) => reading >= limit;\nconsole.log(isAccepted(12, 10)); // true",
        "Write a function that receives a measured diameter and acceptable range, then returns pass or review.",
        "Try a value below, equal to and above the limit. Decide explicitly whether the boundary passes."),
      lesson("javascript-data", "Transform arrays and objects", "Array methods, object shapes and immutability",
        "Filter and summarize records without changing the original data.",
        `An object is like a small card with labeled facts, such as a part code and whether it passed inspection. An array is a row of those cards. map makes a changed list, filter keeps only cards that match a rule, and reduce combines many cards into one answer, such as a total.

The rejects line checks each inspection and keeps the ones that did not pass. The labels line makes a new list containing just each part code. These methods make new results, so the original inspection list stays unchanged.`,
        "const rejects = checks.filter(check => !check.passed);\nconst labels = checks.map(check => check.partCode);",
        "Given inspection records, create a list of failed part codes and count the failures.",
        "A filter callback must return true for items to keep. Avoid sorting the original array if another view uses it."),
      lesson("dom-events", "Respond to user actions", "DOM selection, events and safe rendering",
        "Connect a user action to a predictable page update.",
        `The browser turns HTML into a tree of page pieces called the DOM. JavaScript can find a piece, such as a button, and listen for an event. An event is something that happens, like a click or a key press.

When the button is clicked, the listener changes the status text to "Saved." textContent treats the words as plain text. innerHTML treats text like HTML instructions too, which can be dangerous if the text came from a person. Use textContent for ordinary messages.`,
        "const button = document.querySelector('#add');\nbutton.addEventListener('click', () => {\n  document.querySelector('#status').textContent = 'Saved';\n});",
        "Add a button that appends a row to a visible list using createElement and textContent.",
        "Check that the button does not submit a form accidentally. Use type=\"button\" when needed."),
      lesson("async-fetch", "Load data with Fetch", "Promises, async/await and HTTP errors",
        "Load an API response and show a useful error when the request fails.",
        `Getting information from a server is like sending a question by mail: the answer does not arrive instantly. fetch sends the question and returns a Promise, which is a container for an answer that may arrive later. await tells this async function to wait for that answer before continuing.

An important surprise: a server reply of 404 or 500 is still a reply, so fetch does not automatically treat it as a broken connection. Check response.ok. If it is false, show an error; if it is true, read the data.`,
        "async function loadParts() {\n  const response = await fetch('/api/parts');\n  if (!response.ok) throw new Error('Could not load parts');\n  return response.json();\n}",
        "Load a report from an API. Show a loading state, a useful error and the data when it arrives.",
        "Handle the loading state before the request, and clear it in finally so errors do not leave a spinner running."),
      lesson("react-basics", "React: your first component", "Declarative UI, JSX and one-way data flow",
        "Describe a screen as small components whose output follows the data.",
        `React is a way to describe what a web page should look like. A component is a reusable piece of the page, like a building block. When its information changes, React updates the page for us.

Greeting receives name as a prop, which is information sent in by its parent. If name is "Asha", the component displays "Welcome, Asha". JSX lets us put JavaScript values inside the page description using curly braces.`,
        "function Greeting({ name }) {\n  return <h1>Welcome, {name}</h1>;\n}",
        "Create a component that shows a part code and inspection status from props. Render it twice with different values.",
        "The same component should render both records. Props are inputs; do not mutate them."),
    ],
  },
  {
    id: "react",
    title: "React interface development",
    range: "DAYS 17—21",
    color: "pink",
    description: "Build reusable interfaces that respond to changing data.",
    lessons: [
      lesson("react-components", "Think in React components", "Components, props, composition and lists",
        "Split a page into reusable pieces and render a collection from data.",
        `Think of a web page as a set of LEGO pieces. Each React component is one reusable piece, such as a lesson card. Props are the information passed into a piece; the component should read them, not change them.

When we make a card for every item in an array, React needs a stable key to remember which card is which if the list changes. Use an item's real id, not its position in the list, so React does not mix up the cards.`,
        "function LessonCard({ title, day }) {\n  return <article><span>Day {day}</span><h2>{title}</h2></article>;\n}",
        "Create a reusable inspection-card component and render three records from an array.",
        "Use a stable record id as key; an array index can show the wrong component state after reordering."),
      lesson("react-hooks", "Manage state and effects", "useState, event handlers and useEffect",
        "Model interactive data as state and synchronize external work safely.",
        `State is information a component remembers, such as how many inspections are complete. When state changes, React draws the component again with the new value. The button uses the old count plus one, then React shows the new count.

Do not secretly change a state array in place; make a new array instead. An effect is for connecting React to something outside React, such as a timer or server. If a value can be calculated from state, calculate it directly rather than storing a second copy.`,
        "const [count, setCount] = useState(0);\n<button onClick={() => setCount(value => value + 1)}>Add {count}</button>",
        "Build a counter for completed inspections and a separate derived percentage from total inspections.",
        "Store the count, calculate the percentage during render, and use the functional state update when the new value depends on the old one."),
      lesson("react-router-forms", "Build navigation and forms", "Routes, controlled inputs and validation",
        "Create a form whose data and validation messages are controlled by React.",
        `A form input is controlled when React stores its current text in state. Every key press calls onChange, which updates that state; React then puts the new value back into the box. This keeps the page and the form data in sync.

Before saving, check that required fields have useful values. Show the problem near the field so a person knows what to fix. While the save is happening, disable the button to prevent accidental double submissions.`,
        "const [code, setCode] = useState('');\n<input value={code} onChange={event => setCode(event.target.value)} />",
        "Build a part-registration form. Require a part code and prevent duplicate submissions while saving.",
        "Disable the submit action while pending; trim the code before validating and sending it."),
      lesson("react-api", "Connect React to an API", "Fetch lifecycle, auth headers and error UI",
        "Load authenticated data and present loading, empty, success and failure states.",
        `A React page should show what is happening while it talks to a server: loading, success, no results, or an error. This is like waiting for a delivery: show that it is on the way, then show what arrived, or explain what went wrong.

Keep the network request in a small helper instead of mixing it into every button. A protected request includes the signed-in user's access token in its Authorization header. Check whether the server said the request worked before telling the person it succeeded.`,
        "fetch('/api/progress', {\n  headers: { Authorization: `Bearer ${token}` }\n});",
        "Connect a dashboard card to a protected endpoint and display an empty state when its list is empty.",
        "Check response.ok, keep the token out of URLs, and provide a retry action for recoverable load errors."),
      lesson("frontend-project", "Frontend mini-project", "Build a responsive manufacturing dashboard",
        "Combine semantics, responsive layout, state and API error handling.",
        `A mini-project is a small tool that solves one real problem. Imagine an inspector opening the page: they need to see how many parts passed, find recent checks, and filter the list. Draw those parts before coding.

The pass rate divides passing parts by all inspected parts, then changes the answer to a whole-number percent. Also decide what the page shows when there are no parts, the server is loading, or something goes wrong. Test it on a narrow phone screen and a wide computer screen.`,
        "const summary = { inspected: 42, passed: 39, rejected: 3 };\nconst passRate = Math.round(summary.passed / summary.inspected * 100);",
        "Build a responsive inspection overview with pass rate, recent inspections, a filter and an empty state.",
        "Test zero records, a failed request and a long part code. Ensure status is communicated with text, not color alone."),
    ],
  },
  {
    id: "database",
    title: "SQL & data modelling",
    range: "DAYS 22—27",
    color: "green",
    description: "Query reliable data and design tables around real relationships.",
    lessons: [
      lesson("sql-basics", "Meet relational databases", "Tables, rows, keys and SELECT",
        "Read a table and select only the records and columns you need.",
        `A relational database is like a collection of tidy tables. A table has columns (the kinds of facts) and rows (one record each). A primary key is a unique label for a row, like an ID number on a library card.

SQL is how we ask the database questions. SELECT names the columns we want, FROM names the table, WHERE keeps only rows that match a rule, and ORDER BY sorts them. This query asks for rejected inspections and puts the newest first.`,
        "SELECT part_code, status\nFROM inspections\nWHERE status = 'REJECTED'\nORDER BY inspected_at DESC;",
        "List rejected inspections from the last seven days, newest first.",
        "Filter with a date boundary and sort newest first. Avoid SELECT * in reports that need only two columns."),
      lesson("sql-crud", "Create and update records", "INSERT, UPDATE, DELETE and constraints",
        "Write safe data changes and protect records with constraints.",
        `These are the three ways to change table data: INSERT adds a row, UPDATE changes matching rows, and DELETE removes matching rows. Think of them as adding, editing, and removing cards in a filing cabinet.

The UPDATE example changes the reorder level only for the part with code WIRE-01. The WHERE line is very important: without it, every part could be changed. First run a SELECT with the same WHERE rule to check which rows will be affected. A constraint is a safety rule the database checks for us.`,
        "UPDATE parts\nSET reorder_level = 20\nWHERE part_code = 'WIRE-01';",
        "Insert a part, update its reorder level and explain how you would verify the right row changed.",
        "Without WHERE an UPDATE affects every row. Use a transaction for a set of related changes."),
      lesson("sql-joins", "Connect related tables", "Foreign keys and JOIN types",
        "Combine an inspection with its part and inspector without duplicating data.",
        `Tables can point to related rows instead of copying the same facts again and again. A foreign key is a saved ID that points to a row in another table, like writing a book's library number on a checkout card.

JOIN lets SQL place related facts next to each other. The example joins each inspection to its part so the result includes the part code. INNER JOIN keeps only rows with a match. LEFT JOIN keeps every row from the first table, even when the second table has no match.`,
        "SELECT i.id, p.part_code, i.status\nFROM inspections i\nJOIN parts p ON p.id = i.part_id;",
        "Show each inspection with part code and inspector name. Keep inspections even if the inspector record is missing.",
        "Join inspections to parts and inspectors, then use LEFT JOIN for the optional inspector relationship."),
      lesson("sql-aggregation", "Summarize with SQL", "COUNT, AVG, GROUP BY and HAVING",
        "Calculate useful quality metrics grouped by product or date.",
        `Sometimes we want a summary instead of every individual row. COUNT counts rows, AVG finds an average, and other aggregate functions make totals or extremes. GROUP BY puts rows into piles with the same value, like sorting inspection cards by status.

The example makes one pile for each status and counts its rows. WHERE would remove individual rows before the piles are made. HAVING removes whole piles after the counts are known.`,
        "SELECT status, COUNT(*) AS total\nFROM inspections\nGROUP BY status\nHAVING COUNT(*) > 2;",
        "Calculate pass and reject counts by part code for a date range.",
        "Use WHERE to limit the time range, then group by part code and status."),
      lesson("postgres-indexes", "Improve query performance", "Indexes, normalization and transactions",
        "Choose an index for a real query and explain its trade-offs.",
        `An index is like the index at the back of a book: it helps you find a topic without reading every page. A database index can speed up searches, but it takes extra space and needs updating whenever data changes. So we add an index to help a real, frequently used query—not just because we can.

Normalization means storing each fact in the right place instead of repeating it many times. A transaction groups related changes: either all happen, or none happen, so the data does not get stuck halfway through.`,
        "CREATE INDEX idx_inspections_date\nON inspections (inspected_at DESC);",
        "Pick an index for a frequent query filtering by part and sorting by inspection date. Explain what data changes might cost.",
        "A composite index should usually start with the commonly filtered column; verify the query plan instead of adding indexes blindly."),
      lesson("database-design", "Design a small database", "Entities, relationships and schema review",
        "Turn a real workflow into tables with clear keys and relationships.",
        `Design a database by first listing the important things people talk about: parts, work orders, inspections, and defects. Each thing becomes a table. Each table needs a unique key so we can tell its rows apart.

Then ask how the things connect. One inspection can have many defects, so each defect can store the inspection's ID. This is a foreign key. Keep each fact in one sensible place so that changing a fact does not require fixing many copies.`,
        "CREATE TABLE defects (\n  id BIGINT PRIMARY KEY,\n  inspection_id BIGINT NOT NULL REFERENCES inspections(id),\n  description TEXT NOT NULL\n);",
        "Sketch tables for work orders, parts and inspection results. Mark each key and relationship.",
        "A work order can have many inspections, so the inspection table holds the work_order_id foreign key."),
    ],
  },
  {
    id: "backend",
    title: "Spring Boot backend",
    range: "DAYS 28—37",
    color: "orange",
    description: "Turn Java code into maintainable and secure web services.",
    lessons: [
      lesson("java-advanced", "Level up your Java", "Interfaces, generics, lambdas and streams",
        "Use an interface to separate behavior from its implementation.",
        `An interface is a promise that a class can do certain jobs. It is like a remote control that says which buttons exist, without saying how the TV works inside. Generics tell Java what kind of things a collection holds, so Java can catch mismatches early.

A lambda is a short way to describe a small action. A stream lets us pass a list through steps: keep active parts, then take each part's code. Use these tools when they make the steps clearer; a simple loop is better if it is easier to understand.`,
        "List<String> codes = parts.stream()\n  .filter(Part::isActive)\n  .map(Part::getCode)\n  .toList();",
        "Filter active work orders and return their unique order numbers. Keep the code readable.",
        "Use a Set if uniqueness is required. Do not add a stream just to make a simple loop harder to read."),
      lesson("maven-spring", "Understand Maven and Spring", "Dependencies, IoC and dependency injection",
        "Explain how Maven dependencies and Spring-managed objects fit together.",
        `Maven is a helper that downloads libraries and builds the Java project. The pom.xml file is its shopping list and instruction sheet. Spring is a framework that creates important objects and connects them for us.

An object managed by Spring is called a bean. Constructor injection means the object receives what it needs when it is created. InspectionService receives a repository this way, so it does not have to build its own database connection. It is also easier to replace the repository with a fake one in a test.`,
        "@Service\nclass InspectionService {\n  private final InspectionRepository repository;\n  InspectionService(InspectionRepository repository) { this.repository = repository; }\n}",
        "Create a service that depends on a repository through its constructor. Explain why it should not instantiate MongoClient itself.",
        "Spring supplies the repository. Constructor injection makes the dependency explicit and replaceable in tests."),
      lesson("spring-boot", "Start a Spring Boot API", "Application setup, configuration and profiles",
        "Run the app with configuration supplied outside the source code.",
        `Spring Boot is a Java tool that gives a web app many useful parts without us wiring every part by hand. It can read settings from configuration files or environment variables. An environment variable is a setting supplied outside the program when it starts.

The first line uses the host's PORT when one exists, otherwise it uses 8080 for local work. The database password should come from a private environment variable, not from a file committed to GitHub. That keeps secrets out of the code people can download.`,
        "server.port=${PORT:8080}\nspring.data.mongodb.uri=${MONGODB_URI}",
        "Add a configurable port and a required database connection setting. Confirm no credential is committed.",
        "A fallback is suitable for a local port, not for a production database password."),
      lesson("spring-rest", "Design a REST endpoint", "HTTP methods, resources and status codes",
        "Choose a route and HTTP status that match an operation.",
        `An API is a way for programs to ask each other for information or actions. A REST API organizes those actions around things, such as parts or inspections. GET reads information, POST creates something, PATCH changes part of it, and DELETE removes it.

Routes should make the action easy to guess. A status code is a short answer from the server: 200 means okay, 201 means created, and 404 means the thing was not found. Good status codes help the screen show the right message.`,
        "@GetMapping(\"/api/parts/{id}\")\nPartView getPart(@PathVariable String id) {\n  return service.findView(id);\n}",
        "Design endpoints to list parts, create one and fetch one by id. State the response status for creation and missing data.",
        "Use POST for creation, return 201 Created, and return 404 when the requested part does not exist."),
      lesson("spring-layers", "Separate web and business logic", "Controllers, services, repositories and DTOs",
        "Keep HTTP concerns out of business rules and persistence documents.",
        `A web app backend is easier to understand when its jobs are separated. A controller is the front desk: it receives the web request and sends back a response. A service is the rule keeper: it decides whether the requested work is allowed. A repository is the filing clerk: it reads and saves data.

A DTO is a small package of information that is safe to send over the network. It keeps private database details from accidentally appearing in the browser. The controller checks the request shape, the service applies the rules, and the repository stores the result.`,
        "@PostMapping(\"/api/inspections\")\nInspectionView create(@Valid @RequestBody CreateInspectionRequest request) {\n  return service.create(request);\n}",
        "Sketch a controller, service and repository flow for creating an inspection.",
        "The controller validates the request shape; the service checks business rules; the repository persists a domain record."),
      lesson("spring-jpa", "Persist data with Spring Data", "Repository methods, mapping and relationships",
        "Map an application object to a stored document or relational row.",
        `A repository is a helper that knows how to find and save records, so the rest of the app does not need to write database commands everywhere. Spring Data can create common repository operations from clear method names.

MongoDB stores document-shaped records, while a relational database stores rows connected by keys. Neither choice is always best. Choose based on the information you need to save and the questions your app needs to answer. Use Optional to represent "we may not find this part."`,
        "interface PartRepository extends MongoRepository<Part, String> {\n  List<Part> findByActiveTrue();\n}",
        "Add a repository query for active parts sorted by code. Decide what should happen when a part is not found.",
        "Use a repository method with a clear return type; a service can convert an absent optional to a 404 response."),
      lesson("spring-crud", "Build a CRUD service", "Create, read, update and delete",
        "Implement one resource end-to-end with validation and clear responses.",
        `CRUD is short for Create, Read, Update, and Delete—the basic jobs for managing a record. For a part, that means add a part, look it up, change an allowed detail, or remove it.

Before saving, check that the input makes sense. Before showing or changing a record, check that the signed-in person has permission. The server must do these checks even if the screen already hides a button, because someone can send a request without using the screen.`,
        "@PostMapping\nResponseEntity<PartView> create(@Valid @RequestBody PartRequest request) {\n  return ResponseEntity.status(201).body(service.create(request));\n}",
        "Build CRUD routes for a part. Prevent changing an immutable part code after creation.",
        "The service should enforce immutability; a frontend restriction alone can be bypassed."),
      lesson("spring-security", "Protect an API", "Authentication, authorization and token basics",
        "Distinguish proving identity from checking permission.",
        `Authentication asks, "Who are you?" A person proves this by signing in. Authorization asks, "Are you allowed to do this?" For example, a learner may see their own progress, while an admin may manage support tasks.

The server checks passwords and should store only a one-way password hash, not the original password. A protected route must check permission every time it is called. Never trust a user ID sent by the browser as proof that the person owns that account.`,
        "authorizeHttpRequests(auth -> auth\n  .requestMatchers(\"/api/admin/**\").hasRole(\"ADMIN\")\n  .anyRequest().authenticated());",
        "Protect learner progress so one user cannot read another user's records. Restrict reset administration to admins.",
        "Derive the user id from the verified server-side authentication, not from a request parameter supplied by the browser."),
      lesson("validation-errors", "Validate input and report errors", "Bean Validation, exception handling and API contracts",
        "Reject bad input with a useful message without hiding server failures.",
        `Validation is a set of checks that stops bad information at the door. For example, a part code should not be empty and a quantity should not be below zero. The web boundary checks simple things like required fields; the service checks rules about how the business works.

If the person sent an invalid request, return a clear message that helps them fix it. If the server itself has a surprise problem, do not pretend it worked. Keeping these responses honest makes bugs easier to find.`,
        "public record PartRequest(\n  @NotBlank String code,\n  @Min(0) int quantity\n) {}",
        "Require a non-empty part code and non-negative quantity. Return a 400 response for invalid input.",
        "Validation errors are client mistakes (400); an unexpected database failure should remain a server error and be logged."),
      lesson("backend-project", "Backend project checkpoint", "Document a secure manufacturing quality API",
        "Review API behavior with tests before adding more features.",
        `A feature is not finished just because the happy path works once. Imagine a small set of doors to test: a good request should work, a bad request should be rejected, a person without permission should be blocked, and a missing record should be reported as missing.

Tests let us check those doors automatically after code changes. A unit test can use a pretend repository instead of a real database. That makes the rule quick to test and helps us catch a mistake before the app is deployed.`,
        "@Test\nvoid rejectsNegativeQuantity() {\n  assertThrows(IllegalArgumentException.class, () -> service.receive(-1));\n}",
        "Add tests for valid inspection creation, invalid measurements, missing work order and an unauthorized request.",
        "A test should fail when the corresponding business rule is removed; avoid tests that only repeat constants."),
    ],
  },
  {
    id: "dsa",
    title: "Problem solving & engineering",
    range: "DAYS 38—45",
    color: "teal",
    description: "Practice core interview patterns and professional engineering habits.",
    lessons: [
      lesson("complexity", "Measure algorithm cost", "Big-O time and space complexity",
        "Compare two solutions by how their work grows as input grows.",
        `Big-O is a way to compare how much work a solution needs when the input gets bigger. It does not tell us the exact number of seconds. If we visit each of n items once, the work grows like n, written O(n). If we compare every item with every other item, the work can grow like n times n, written O(n²).

The loop visits each value once, so doubling the list roughly doubles the work. We also think about extra memory: a solution might be faster but need a bigger helper container.`,
        "for (int value : values) {\n  total += value;\n} // O(n) time, O(1) extra space",
        "Estimate time and extra space for finding duplicates with a nested loop, then with a HashSet.",
        "Nested comparison is O(n²); a HashSet usually makes the scan O(n) with O(n) extra space."),
      lesson("dsa-array-string", "Solve array and string problems", "Two pointers, frequency counts and edge cases",
        "Choose a simple pattern and explain why it covers every input.",
        `An array is a row of boxes, and a string is a row of letters. Some problems can be solved by two pointers: put one finger at the left end and one at the right end, then move them inward. This is especially useful when the numbers are already sorted.

A frequency map is like a tally sheet: each word or number gets a count. Before coding, try an empty row, one item, repeated items, and a pair right at the target. These small tests help us notice missing cases.`,
        "int left = 0, right = values.length - 1;\nwhile (left < right) {\n  if (values[left] + values[right] == target) break;\n  if (values[left] + values[right] < target) left++; else right--;\n}",
        "Given a sorted array, find whether any pair adds to a target without checking every pair.",
        "The two-pointer approach is O(n) after sorting. Explain why moving the left pointer increases the sum."),
      lesson("search-sort", "Search and sort efficiently", "Binary search, comparator and sorting cost",
        "Use binary search only when its preconditions are true.",
        `Searching a sorted list is like finding a word in a dictionary. Open near the middle: if the target should come earlier, ignore the second half; if it should come later, ignore the first half. Repeat with the smaller half. This is binary search.

Each step cuts the number of possible places roughly in half, so even a very large list takes relatively few checks. The list must already be sorted, and the low/high markers must move past the middle so the search cannot get stuck.`,
        "int mid = low + (high - low) / 2;\nif (values[mid] < target) low = mid + 1;\nelse high = mid - 1;",
        "Implement binary search and return -1 when the target is missing. Test the first, last and only element.",
        "The input must be sorted. Updating the bounds past mid is what guarantees progress."),
      lesson("linked-lists", "Understand linked lists", "Nodes, references and pointer movement",
        "Trace how references change during list traversal.",
        `A linked list is like a treasure hunt. Each clue is a node that holds a value and points to the next clue. The first clue is called the head. To find the fifth item, we start at the head and follow one pointer at a time.

Adding a node next to a node we already found can be quick, because we only change a couple of links. But finding a far-away node takes a walk through the list. When changing links, save the old next node first so we do not lose the rest of the chain.`,
        "Node current = head;\nwhile (current != null) {\n  System.out.println(current.value);\n  current = current.next;\n}",
        "Draw three nodes, then explain how to insert a new node after the first node.",
        "Update the new node's next reference before replacing the first node's next reference."),
      lesson("stacks-queues", "Use stacks and queues", "LIFO, FIFO and practical use cases",
        "Pick a data structure that matches the order work should be processed.",
        `A stack works like a pile of plates: the last plate placed on top is the first one picked up. This is called last-in, first-out, or LIFO. It is useful for undo buttons.

A queue works like a line at a lunch counter: the first person who joins the line is served first. This is first-in, first-out, or FIFO. In the example, WO-42 is put at the back and removed from the front, so it is handled first.`,
        "Deque<String> pending = new ArrayDeque<>();\npending.addLast(\"WO-42\");\nString next = pending.removeFirst();",
        "Model work orders waiting for inspection. Add two orders and show which one is processed first.",
        "For FIFO, add at the end and remove from the front. Avoid using ArrayList remove(0) for a busy queue."),
      lesson("hashmap-recursion", "Hash maps and recursion", "Fast lookup, base cases and call stacks",
        "Use a map for repeated lookup and make recursive work terminate.",
        `A HashMap is like a dictionary: look up a key, such as a defect name, to find its value, such as how many times it happened. It is usually very quick to find a value by its key.

Recursion is when a method solves a small part, then asks itself to solve an even smaller part. The factorial example keeps multiplying by a smaller number. The base case, n <= 1, is the stop sign. Without a stop sign, the method would keep calling itself until it ran out of room.`,
        "int factorial(int n) {\n  if (n <= 1) return 1;\n  return n * factorial(n - 1);\n}",
        "Count how often each defect category appears using a map. Then identify the base case for summing numbers recursively.",
        "A missing base case can recurse forever. A map's getOrDefault is useful for the first occurrence."),
      lesson("trees-graphs", "Explore trees and graphs", "Traversal, breadth-first search and visited sets",
        "Choose a traversal based on whether you need depth or nearest distance.",
        `A tree is a set of connected points with a starting point and branches, like a family tree. A graph is a more general map: places are points and connections are lines. A graph can loop back to a place we already visited.

A visited set is a checklist that stops us from exploring the same place forever. Breadth-first search checks nearby places first, like ripples spreading across water. Depth-first search follows one path as far as it can, then comes back.`,
        "Queue<String> queue = new ArrayDeque<>();\nSet<String> visited = new HashSet<>();\nqueue.add(start); visited.add(start);",
        "Model machines connected by production routes. Explain how to find all reachable machines without looping forever.",
        "Mark a node visited when adding it to the queue, not only after removal, to avoid duplicate work."),
      lesson("testing-git-solid", "Test and maintain code", "Unit tests, Git, SOLID and review habits",
        "Use a small test and a clear commit to make a change safer.",
        `A unit test checks one small behavior, like asking whether a measurement exactly at the limit counts as a pass. Testing this edge catches mistakes such as using > when the rule should be >=.

Git is a time machine for code: it saves named snapshots so we can see what changed and return to earlier work. A good commit message says what the change does. Keep each class focused on a clear job, and read the changes before saving a snapshot.`,
        "@Test\nvoid classifiesBoundaryAsPass() {\n  assertTrue(service.isAccepted(10, 10));\n}",
        "Write a test for a measurement exactly at the limit. Commit the change with a message describing the behavior.",
        "A boundary test catches >= versus > mistakes. Review the diff before committing."),
    ],
  },
  {
    id: "projects",
    title: "Portfolio projects",
    range: "DAYS 46—54",
    color: "yellow",
    description: "Turn real manufacturing knowledge into demonstrable software.",
    lessons: [
      lesson("project-planning", "Plan before coding", "User stories, scope and architecture",
        "Turn an unclear idea into a small deliverable with acceptance criteria.",
        `Before building, imagine one real person using the app. A user story explains what that person needs and why. For example, an inspector wants to record a measurement so they can spot a part that is out of range.

Acceptance criteria are a checklist of things we can see happen: a valid measurement saves, an invalid one shows a message, and the right person can view the record. Build one small complete path first, from form to saved result, before adding extra screens.`,
        "As a quality inspector, I want to record a measurement so I can identify out-of-range parts.",
        "Write three acceptance criteria for an inspection record and draw the path from form to database.",
        "Include valid input, invalid input and who is allowed to see the record."),
      lesson("employee-management", "Plan employee management", "Roles, records and access boundaries",
        "Define core screens and data for an employee management app.",
        `An employee app needs more than buttons to add and edit rows. First decide who uses it and what they need to do. A staff member might see a directory, while a manager may update department details.

Write down only the information the app truly needs, such as name and department. Salary and private details need stronger protection and should only be returned to people who are allowed to see them. Plan these rules before building the screens.`,
        "Employee: id, name, department, startDate, active",
        "Write a data dictionary and three user stories for an employee directory and admin workflow.",
        "Do not store data the app does not need. Protect private fields in server responses."),
      lesson("employee-ui", "Build the employee interface", "Tables, forms and responsive states",
        "Create a usable employee directory with search and clear feedback.",
        `A directory should explain what is happening in every situation. While people load, show a loading message. If there are no people yet, explain how to add one. If loading fails, show an error and a way to try again.

Search should update the visible list as the user types. Make sure a person can use the search box with a keyboard and can tell which filter is active. Test no matches, one result, and a long name that might not fit.`,
        "const visible = employees.filter(person =>\n  person.name.toLowerCase().includes(query.toLowerCase())\n);",
        "Design the directory, an add-employee form and a mobile-friendly detail view.",
        "Test no employees, one employee and a search with no matching result."),
      lesson("employee-api", "Add employee API operations", "DTOs, permissions and safe updates",
        "Implement one employee workflow across the UI and backend.",
        `When the screen asks to create an employee, it sends a message called an HTTP request to the server. The server checks that the information is valid, checks that the person is allowed to make the change, then saves it.

The server should send back only the fields this person is allowed to see. Hiding a salary field in the screen is not enough—the server must keep it out of the response too.`,
        "POST /api/employees\nGET /api/employees/{id}\nPATCH /api/employees/{id}",
        "Implement create and list endpoints. Add a test proving a regular user cannot change admin-only fields.",
        "Authorization must be checked on the server for every write, not just by hiding a button."),
      lesson("persistence", "Connect project data", "Database integration, migrations and seed data",
        "Persist realistic sample records and verify they survive a restart.",
        `A database is like a filing cabinet the app can use again tomorrow. Saving a record is called persistence. To check that saving works, create a sample part, restart the app, and see whether the part is still there.

Seed data is a small set of pretend examples that helps someone explore the project. Real accounts and secrets must not be sample data. Keep usernames, passwords, and private connection addresses out of code shared on GitHub.`,
        "MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>",
        "Add a few clearly fictional sample records and document how to configure a local database.",
        "Never commit a real connection string. Use least-privilege database credentials."),
      lesson("auth-roles", "Add identity and roles", "Sign-in, ownership and authorization tests",
        "Prove that a signed-in user can access only permitted records.",
        `A login proves who is using the app, but each action still needs a permission check. A person might be allowed to see their own records but not someone else's. A role such as learner or admin describes a group of permissions.

Never trust an ID just because the browser sent it in a URL. The server should read the signed-in user's identity from a verified token, then compare it with the record's owner. This is like checking a name on a library card before opening a private locker.`,
        "if (!record.ownerId().equals(currentUserId)) {\n  throw new AccessDeniedException(\"Not allowed\");\n}",
        "Add student and admin roles. Write one test that allows the owner and one that denies a different user.",
        "The authorization test should call the protected service or endpoint, not merely assert a button is hidden."),
      lesson("inventory-project", "Build an inventory workflow", "Stock movements, validation and low-stock rules",
        "Record stock changes as traceable events instead of overwriting history.",
        `Inventory is the number of items available. Instead of silently replacing the number, record each stock movement: what part changed, how many, why, when, and who made the change. This gives us a history that can explain the current balance.

Stock-in adds items; stock-out removes them. Before removing items, check that enough are available so the balance cannot become negative. Try the edge cases: zero items, a missing part, and asking to take more than the shelf holds.`,
        "StockMovement: partCode, quantityDelta, reason, createdAt, createdBy",
        "Implement stock-in and stock-out. Reject a stock-out that would make inventory negative.",
        "Test a missing part, zero quantity and an outflow larger than current stock."),
      lesson("manufacturing-project", "Build the quality dashboard", "Inspections, defects and non-conformance reports",
        "Model a manufacturing inspection workflow using knowledge from your current field.",
        `A quality dashboard is like a clear notebook for checking products. A work order says what is being made. An inspection stores what was measured, and a defect record explains what failed.

Keep the actual measurement and the allowed range together. For example, if the rule says a measurement must be between a lower and upper limit, save both the number and those limits. Then another person can understand why the app marked the part as passing or needing review.`,
        "Inspection: workOrderId, measurement, unit, lowerLimit, upperLimit, result",
        "Design a screen for strand diameter checks and a non-conformance record when a result fails.",
        "Store measured values with units and record the limit used at inspection time."),
      lesson("testing-deploy", "Test and deploy a project", "Test strategy, deployment and operational checks",
        "Prepare a project that another person can run and evaluate.",
        `A project is ready for someone else when they can understand it, start it, and try it. A README is the instruction sheet: explain the problem, the features, what tools you used, how to run it, and how to test it.

Before sharing a deployed link, check that the app starts, the database settings are private, and the logs do not show errors. Ask a friend to follow your instructions without help; if they get stuck, improve the guide.`,
        "README sections: Problem · Features · Stack · Setup · Tests · Demo",
        "Write a setup guide, add API tests and deploy one project using environment variables for secrets.",
        "Ask a person unfamiliar with the project to follow the README from a clean checkout."),
    ],
  },
  {
    id: "career",
    title: "Job readiness",
    range: "DAYS 55—60",
    color: "indigo",
    description: "Present your skills clearly and practice the hiring process.",
    lessons: [
      lesson("resume-portfolio", "Tell your project story", "Resume, GitHub and measurable outcomes",
        "Describe a project through the problem, your contribution and the result.",
        `A project story is like telling how you solved a puzzle. Start with the problem a person had, describe what you built and why, then say how you checked that it worked.

Be honest about the result. If you did not measure a time saving, do not claim one. You can still explain what the app does, which technologies you used, and which tests you wrote. Put your clearest project where people can find it easily.`,
        "Built an inspection tracker with role-based access and 18 API tests to reduce manual spreadsheet handoffs.",
        "Write a truthful three-line project summary and pin the project repository on your profile.",
        "Use action + technology + verifiable result. Remove vague claims like 'expert in all technologies'."),
      lesson("java-spring-interview", "Practice Java interviews", "OOP, collections, Spring and API design",
        "Answer a technical question with a concise explanation and example.",
        `When someone asks a technical question, first explain the idea in simple words. Then give a small example and say when you would choose it. For example, a HashMap helps you look up a value by a key, while a List is better when order matters.

If you are unsure, say what you do know, ask a clarifying question, and think through a small example. Interviewers want to see how you reason, not only whether you memorized a sentence.`,
        "HashMap offers average O(1) lookup; it does not preserve insertion order. Use LinkedHashMap when order matters.",
        "Explain dependency injection, the difference between List and Set, and one API design decision from your project.",
        "Avoid memorized definitions without showing when you would use the concept."),
      lesson("frontend-sql-interview", "Practice frontend and SQL interviews", "React state, HTTP, joins and indexes",
        "Explain a UI state choice and write a query that joins two related tables.",
        `For a frontend question, explain where the information comes from, where React stores it, and what the screen shows while waiting or when something fails. For a database question, first name the tables and how their rows are connected.

The query starts with every part, then adds inspection counts when they exist. LEFT JOIN keeps a part even when it has zero inspections. A grouped query makes one result row for each part code.`,
        "SELECT p.part_code, COUNT(i.id)\nFROM parts p LEFT JOIN inspections i ON i.part_id = p.id\nGROUP BY p.part_code;",
        "Explain why the query uses LEFT JOIN. Then describe how React should show a failed API request.",
        "LEFT JOIN keeps parts with no inspections. A failed request should show an error and retry option, not an empty success state."),
      lesson("dsa-assessment", "Complete a DSA practice set", "Clarify, solve, test and analyze",
        "Follow a repeatable problem-solving process under time pressure.",
        `A problem-solving routine is like a map for a tricky walk. First say the problem back in your own words. Ask how big the input can be and what to do when it is empty. Try a simple solution, then test it with a tiny example.

After it works, see if a better pattern can save time or memory. Explain the cost of your method at the end. Talking through your choices helps another person follow your thinking.`,
        "Plan: examples → brute force → pattern → implementation → edge cases → complexity",
        "Solve two array problems in 45 minutes. Explain one solution without looking at notes.",
        "Check empty input, duplicates, boundary values and the largest expected input."),
      lesson("hr-communication", "Prepare for HR conversations", "Career transition, communication and salary",
        "Explain your manufacturing experience as a strength without overstating IT experience.",
        `Changing careers does not erase the useful things you already know. Manufacturing work may have taught you to follow a process, check measurements, notice defects, and improve a workflow. Those habits also matter when building software.

Tell a short story: what you did before, what made you interested in software, what you have learned, and what project you built. Be truthful about your experience and describe one example you can explain in detail.`,
        "Situation → action → result → what I learned",
        "Practice a one-minute introduction and a truthful answer to 'Why are you moving into software?'.",
        "Mention your degree, practical projects and manufacturing insight. Keep the answer positive and concrete."),
      lesson("final-mock", "Your final readiness review", "Mock interview, portfolio review and next steps",
        "Identify what is ready, what needs practice and how to continue after day 60.",
        `Finishing 60 days is a beginning, not a magic finish line. You have practiced foundations, but becoming confident takes more projects, feedback, and practice. A mock interview is a practice game: try it, notice where you felt stuck, and choose what to improve next.

Write three small next steps, such as fixing one project bug, practicing SQL joins, or asking someone to review your resume. A clear plan helps you keep moving toward your goal.`,
        "Review: Java · SQL · REST · React · DSA · project walkthrough · communication",
        "Record a 30-minute mock interview, review your answers, and write three specific next actions.",
        "A clear gap list is progress. Apply when your core project is explainable and keep improving while interviewing."),
    ],
  },
];

let nextDay = 0;
export const PHASES = RAW_PHASES.map((phase) => ({
  ...phase,
  lessons: phase.lessons.map((item) => ({
    ...item,
    phaseId: phase.id,
    phaseTitle: phase.title,
    day: ++nextDay,
  })),
}));

export const LESSONS = PHASES.flatMap((phase) => phase.lessons);
