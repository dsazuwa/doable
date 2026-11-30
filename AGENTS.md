<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## TypeScript, React & Formatting Conventions

### 0. Scope & Diff Hygiene
- **Touch Only What Is Needed:** Apply these formatting and structural conventions to **new code and lines you directly modify**. Do not reformat, reorder, or restyle unrelated code in existing files during feature or bug-fix work unless explicitly asked to refactor.

### 1. Component & Function Signatures
- **Direct Parameter Typing:** Always type props directly in the function parameters (`function Button({ label }: ButtonProps)`). Never use `React.FC` or `React.FunctionComponent`.
- **Omit Component Return Types:** Let TypeScript automatically infer the JSX return type of React components. Do not add explicit return annotations like `: JSX.Element` or `: ReactNode` to components.
- **Named `function` Declarations for Handlers:** Always use standard named `function` declarations for components, custom hooks, event handlers, and internal helpers (e.g., `function updateDraft(...)`) instead of `const` arrow functions (`const updateDraft = (...) =>`). Use arrow functions for inline callbacks—including JSX event props (`onClick={() => ...}`), React hooks (`useEffect(() => ...)`), and array methods (`.map`, `.filter`).

### 2. Named Types, Inline Types & Inference
- **Require Named Types (Highest Priority):** Always extract a named `type` or `interface` (e.g., `DefaultsFormProps`, `DefaultsDraft`) for object shapes that are:
  - Exported or shared across files
  - Passed into React Context (`createContext<T>`)
  - Stored in object state (`useState<T>`)
  - Component props or hook return types with **3 or more properties**
- **Prefer Type Inference for Internal Helpers:** For private, single-use helpers, let TypeScript infer the return type automatically unless an explicit named type improves readability.
- **When Inline Types Are Preferred:** Use inline object types only for **1–2 simple properties** (e.g., `{ title: string }`) that do not meet any of the named-type criteria above.

### 3. Conditional & Styling Conventions
- **Braceless Single-Line Guard Clauses:** Omit curly braces **only** for single-line early exits (`return`, `continue`, `break`), such as `if (!data) return null;`. Always use curly braces `{}` for conditionals that perform side effects (like calling functions or updating state), wrap onto a new line, or include an `else` / `else if` branch.
- **Tailwind Class Merging:** Always use the `cn()` utility for conditional or dynamic Tailwind classes (e.g., `className={cn('base-class', isActive && 'active-class')}`). Never use template literals with embedded ternaries inside `className` (e.g., avoid ``className={`base-class ${isActive ? 'active' : ''}`}``).

### 4. Vertical Spacing & Readability
- **JSX Sibling Separation:** Always leave a blank line between multi-line sibling JSX elements (e.g., between sections, form fields, buttons, and grid blocks) for visual breathing room.
- **JSX Slot Props:** Add a blank line before and after props whose value is a multi-line JSX element or fragment (e.g., `trigger={<Button>...</Button>}` or `footer={<>...</>}`). Do **not** add blank lines around multi-line `className={cn(...)}`, event handlers, or primitive props.
- **Logical & Dependency-Driven Grouping:** Group related code together separated by single blank lines. Let hook and variable dependencies dictate order (e.g., place a `useEffect` after the `useState` or `useRef` it reads), generally flowing from:
  1. External hooks and data fetching
  2. Local state (`useState`), refs (`useRef`), and state reset checks
  3. Derived values, IDs, and dependent effects (`useEffect`)
  4. Helper functions and event handlers (with a blank line between each function)
- **Guard Clauses & Returns:** Leave a blank line after early-return guard clauses and before the final `return` statement.
- **Object Method Separation:** Leave one blank line between adjacent object methods when either method spans multiple lines. Keep consecutive simple properties together.
