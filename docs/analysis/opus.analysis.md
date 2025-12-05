# In-Project Web Component Analysis: `ck-editable-array`

**Entry File:** `src/components/ck-editable-array/ck-editable-array.ts`  
**Analysis Date:** December 3, 2025  
**Analysis Type:** Static Analysis Only

---

## 1. Executive Summary

### Purpose
`ck-editable-array` is a template-driven web component for editing arrays of data. It enables inline or modal editing of array items with display/edit mode toggling, validation, undo/redo, batch operations, and comprehensive accessibility support.

### Type
**Native Custom Elements v1** with Shadow DOM (Open mode)

### Complexity
**Complex** — The component spans ~1,760 lines across 4 TypeScript modules, implements multiple APIs (undo/redo, batch operations, form integration, reordering), schema-driven validation, modal editing, and extensive accessibility features. It manages complex internal state including row snapshots, selection tracking, and history.

### Key Dependencies
- **No external runtime dependencies** — Pure vanilla web component
- **Development dependencies** (from `package.json:35-54`): Jest, TypeScript, Rollup, ESLint, Prettier

---

## 2. Quick Reference

| Aspect         | Details                                                                 |
| -------------- | ----------------------------------------------------------------------- |
| Tag Name       | `<ck-editable-array>`                                                   |
| Key Attributes | `name`, `readonly`, `modal-edit`                                        |
| Main Events    | `datachanged`, `beforetogglemode`, `aftertogglemode`, `selectionchanged`|
| CSS Variables  | 6 variables (`--ck-row-padding`, `--ck-error-color`, etc.)              |
| Shadow DOM     | Yes, Open                                                               |
| Framework      | Native (Custom Elements v1)                                             |

---

## 3. Public API (Consumer-Facing)

### 3.1 Attributes / Properties

| Name | Kind | Type | Default | Required | Reflects | Observed | Description | Evidence |
|------|------|------|---------|----------|----------|----------|-------------|----------|
| `name` | Attr/Prop | `string` | `""` | No | No | Yes | Base name for form field naming | `ck-editable-array.ts:68` |
| `readonly` | Attr | `boolean` | `false` | No | No | Yes | Disables all editing functionality | `ck-editable-array.ts:68` |
| `modal-edit` | Attr/Prop | `boolean` | `false` | No | Yes | Yes | Edit templates render in modal overlay | `ck-editable-array.ts:213-223` |
| `data` | Prop | `unknown[]` | `[]` | No | N/A | N/A | Array of row data (cloned on read/write) | `ck-editable-array.ts:170-182` |
| `schema` | Prop | `ValidationSchema \| null` | `null` | No | N/A | N/A | JSON Schema-like validation rules | `ck-editable-array.ts:184-188` |
| `i18n` | Prop | `I18nMessages \| undefined` | `undefined` | No | N/A | N/A | Custom validation error messages | `ck-editable-array.ts:190-196` |
| `newItemFactory` | Prop | `() => EditableRow` | `() => ({})` | No | N/A | N/A | Factory function for new rows | `ck-editable-array.ts:198-211` |
| `value` | Prop | `string` | `"[]"` | No | N/A | N/A | JSON string representation of data | `ck-editable-array.ts:646-662` |
| `modalEdit` | Prop | `boolean` | `false` | No | Yes | N/A | Mirrors `modal-edit` attribute | `ck-editable-array.ts:213-223` |
| `canUndo` | Prop (readonly) | `boolean` | `false` | N/A | N/A | N/A | Whether undo is available | `ck-editable-array.ts:232-234` |
| `canRedo` | Prop (readonly) | `boolean` | `false` | N/A | N/A | N/A | Whether redo is available | `ck-editable-array.ts:239-241` |
| `maxHistorySize` | Prop | `number` | `50` | No | N/A | N/A | Maximum undo/redo history entries | `ck-editable-array.ts:246-261` |
| `selectedIndices` | Prop (readonly) | `number[]` | `[]` | N/A | N/A | N/A | Currently selected row indices | `ck-editable-array.ts:426-428` |
| `hasError` | Prop (readonly) | `boolean` | `false` | N/A | N/A | N/A | Error boundary state | `ck-editable-array.ts:756-758` |
| `lastError` | Prop (readonly) | `Error \| null` | `null` | N/A | N/A | N/A | Last error that occurred | `ck-editable-array.ts:763-765` |
| `debug` | Prop | `boolean` | `false` | No | N/A | N/A | Enable detailed error logging | `ck-editable-array.ts:770-776` |
| `form` | Prop (readonly) | `HTMLFormElement \| null` | `null` | N/A | N/A | N/A | Associated form element | `ck-editable-array.ts:638-640` |

### 3.2 Slots

| Name | Required | Purpose | Fallback Content | Evidence |
|------|----------|---------|------------------|----------|
| `display` | Yes | Template for read-only row rendering | None (no rows render without it) | `dom-renderer.ts:295-298` |
| `edit` | Yes | Template for edit mode rendering | None | `dom-renderer.ts:300-303` |
| `styles` | No | Custom CSS injected into shadow DOM | None | `ck-editable-array.ts:858-874` |
| `add-button` | No | Custom add button template | Default "Add Item" button | `dom-renderer.ts:152-193` |
| `button-edit` | No | Custom edit/toggle button | None | `dom-renderer.ts:255-286` |
| `button-save` | No | Custom save button | None | `dom-renderer.ts:255-286` |
| `button-cancel` | No | Custom cancel button | None | `dom-renderer.ts:255-286` |
| `button-delete` | No | Custom delete button | None | `dom-renderer.ts:255-286` |
| `button-restore` | No | Custom restore button | None | `dom-renderer.ts:255-286` |

### 3.3 CSS Custom Properties

| Property | Expected Values | Default | Effect | Evidence |
|----------|-----------------|---------|--------|----------|
| `--ck-row-padding` | Length | `12px` | Row padding | `ck-editable-array.ts:87` |
| `--ck-error-color` | Color | `#dc3545` | Validation error color | `ck-editable-array.ts:88` |
| `--ck-border-radius` | Length | `4px` | Border radius | `ck-editable-array.ts:89` |
| `--ck-border-color` | Color | `#ddd` | Default border color | `ck-editable-array.ts:90` |
| `--ck-focus-color` | Color | `#0066cc` | Focus indicator color | `ck-editable-array.ts:91` |
| `--ck-disabled-opacity` | Number | `0.5` | Disabled element opacity | `ck-editable-array.ts:92` |

### 3.4 CSS Shadow Parts

| Part Name | Element | Purpose | Evidence |
|-----------|---------|---------|----------|
| `root` | `<div>` | Root container element | `ck-editable-array.ts:134` |
| `rows` | `<div>` | Container for all row elements | `ck-editable-array.ts:138` |
| `add-button` | `<div>` | Container for the add button | `ck-editable-array.ts:142` |
| `modal` | `<div>` | Modal overlay element | `ck-editable-array.ts:149` |
| `modal-surface` | `<div>` | Modal dialog surface | `ck-editable-array.ts:154` |

### 3.5 Methods

| Method | Signature | Visibility | Side Effects | Returns | Throws | Evidence |
|--------|-----------|------------|--------------|---------|--------|----------|
| `undo()` | `(): void` | public | Reverts to previous state, fires events | `void` | No | `ck-editable-array.ts:266-282` |
| `redo()` | `(): void` | public | Restores next state, fires events | `void` | No | `ck-editable-array.ts:287-303` |
| `clearHistory()` | `(): void` | public | Clears undo/redo stack | `void` | No | `ck-editable-array.ts:308-311` |
| `moveUp(rowIndex)` | `(rowIndex: number): void` | public | Reorders data, fires `reorder` | `void` | No | `ck-editable-array.ts:345-357` |
| `moveDown(rowIndex)` | `(rowIndex: number): void` | public | Reorders data, fires `reorder` | `void` | No | `ck-editable-array.ts:362-374` |
| `moveTo(from, to)` | `(fromIndex: number, toIndex: number): void` | public | Reorders data, fires `reorder` | `void` | No | `ck-editable-array.ts:379-419` |
| `select(rowIndex)` | `(rowIndex: number): void` | public | Adds to selection | `void` | No | `ck-editable-array.ts:433-438` |
| `deselect(rowIndex)` | `(rowIndex: number): void` | public | Removes from selection | `void` | No | `ck-editable-array.ts:443-447` |
| `toggleSelection(rowIndex)` | `(rowIndex: number): void` | public | Toggles selection state | `void` | No | `ck-editable-array.ts:452-464` |
| `selectAll()` | `(): void` | public | Selects all rows | `void` | No | `ck-editable-array.ts:469-475` |
| `deselectAll()` | `(): void` | public | Alias for `clearSelection` | `void` | No | `ck-editable-array.ts:480-482` |
| `clearSelection()` | `(): void` | public | Clears all selections | `void` | No | `ck-editable-array.ts:487-491` |
| `isSelected(rowIndex)` | `(rowIndex: number): boolean` | public | N/A | `boolean` | No | `ck-editable-array.ts:496-498` |
| `deleteSelected()` | `(): void` | public | Removes selected rows | `void` | No | `ck-editable-array.ts:512-546` |
| `markSelectedDeleted()` | `(): void` | public | Soft-deletes selected rows | `void` | No | `ck-editable-array.ts:551-575` |
| `bulkUpdate(updates)` | `(updates: Record<string, unknown>): void` | public | Updates selected rows | `void` | No | `ck-editable-array.ts:580-603` |
| `getSelectedData()` | `(): unknown[]` | public | N/A | Cloned data of selected rows | No | `ck-editable-array.ts:608-612` |
| `toFormData()` | `(): FormData` | public | N/A | `FormData` object | No | `ck-editable-array.ts:667-682` |
| `toJSON(space?)` | `(space?: number): string` | public | N/A | JSON string | No | `ck-editable-array.ts:716-718` |
| `checkValidity()` | `(): boolean` | public | N/A | `boolean` | No | `ck-editable-array.ts:723-733` |
| `reportValidity()` | `(): boolean` | public | Updates validation UI | `boolean` | No | `ck-editable-array.ts:738-747` |
| `validateRowDetailed(rowIndex)` | `(rowIndex: number): ValidationResult` | public | N/A | `ValidationResult` | No | `ck-editable-array.ts:1556-1567` |
| `clearError()` | `(): void` | public | Clears error boundary state | `void` | No | `ck-editable-array.ts:781-784` |

### 3.6 Events

| Event Name | `detail` Type | When Fired | Bubbles | Composed | Cancelable | Evidence |
|------------|---------------|------------|---------|----------|------------|----------|
| `datachanged` | `{ data: Array }` | On data changes (add, save, delete, restore, edit) | Yes | Yes | No | `ck-editable-array.ts:1181-1188` |
| `beforetogglemode` | `{ index: number, from: string, to: string }` | Before mode switch | Yes | Yes | **Yes** | `ck-editable-array.ts:1391-1403` |
| `aftertogglemode` | `{ index: number, mode: string }` | After mode switch completes | Yes | Yes | No | `ck-editable-array.ts:1447-1455` |
| `selectionchanged` | `{ selectedIndices: number[] }` | When selection changes | Yes | Yes | No | `ck-editable-array.ts:503-510` |
| `reorder` | `{ fromIndex: number, toIndex: number, data: Array }` | When row is reordered | Yes | Yes | No | `ck-editable-array.ts:413-418` |
| `undo` | `{ data: Array }` | After undo operation | Yes | Yes | No | `ck-editable-array.ts:275-280` |
| `redo` | `{ data: Array }` | After redo operation | Yes | Yes | No | `ck-editable-array.ts:296-301` |
| `rendererror` | `{ error: Error, context: string }` | On render error (debug mode) | Yes | Yes | No | `ck-editable-array.ts:798-804` |

### 3.7 Outputs Summary

**Return Values:**
- `data` getter returns a deep-cloned array stripped of internal markers
- `validateRowDetailed()` returns `{ isValid: boolean, errors: Record<string, string[]> }`
- `toFormData()` returns a `FormData` object with flattened keys
- `toJSON()` returns a formatted JSON string
- `checkValidity()` / `reportValidity()` return boolean validity status

**Event Data:**
- `datachanged.detail.data` — Complete cloned data array
- `beforetogglemode.detail` — `{ index, from: 'display'|'edit', to: 'edit'|'display' }`
- `selectionchanged.detail.selectedIndices` — Sorted array of selected indices

**State Exposure:**
- `canUndo` / `canRedo` — History navigation availability
- `selectedIndices` — Current selection state
- `hasError` / `lastError` — Error boundary state
- `editingRowIndex` (internal) — Index of row in edit mode, or -1

---

## 4. Usage Examples

### 4.1 Basic Usage

```html
<ck-editable-array id="people" name="people">
  <template slot="display">
    <div class="row-display">
      <span data-bind="name"></span>
      <span data-bind="email"></span>
      <button data-action="toggle">Edit</button>
      <button data-action="delete">Delete</button>
      <button data-action="restore">Restore</button>
    </div>
  </template>
  
  <template slot="edit">
    <div class="row-edit">
      <input data-bind="name" placeholder="Name" />
      <input data-bind="email" placeholder="Email" />
      <span data-field-error="name"></span>
      <span data-field-error="email"></span>
      <button data-action="save">Save</button>
      <button data-action="cancel">Cancel</button>
    </div>
  </template>
  
  <style slot="styles">
    .row-display { display: flex; gap: 12px; padding: 10px; }
    .row-edit { display: flex; flex-direction: column; gap: 8px; }
    .deleted { opacity: 0.5; text-decoration: line-through; }
  </style>
</ck-editable-array>
```

### 4.2 JavaScript Integration

```typescript
const el = document.querySelector<CkEditableArray>('#people')!;

// Set initial data
el.data = [
  { name: 'Alice', email: 'alice@example.com' },
  { name: 'Bob', email: 'bob@example.com' }
];

// Configure validation schema
el.schema = {
  type: 'object',
  required: ['name', 'email'],
  properties: {
    name: { type: 'string', minLength: 2 },
    email: { type: 'string', pattern: '^[^@]+@[^@]+\\.[^@]+$' }
  }
};

// Custom factory for new items
el.newItemFactory = () => ({ name: '', email: '', active: true });

// Custom validation messages
el.i18n = {
  required: (field) => `${field} is required`,
  minLength: (field, min) => `${field} must have at least ${min} characters`,
  pattern: (field) => `${field} format is invalid`
};

// Listen for changes
el.addEventListener('datachanged', (e: CustomEvent<{ data: unknown[] }>) => {
  console.log('Data updated:', e.detail.data);
  // Sync to server, etc.
});

// Prevent toggle if form is dirty
el.addEventListener('beforetogglemode', (e: CustomEvent) => {
  if (formIsDirty && !confirm('Discard changes?')) {
    e.preventDefault();
  }
});

// Undo/Redo
document.getElementById('undoBtn')!.onclick = () => el.undo();
document.getElementById('redoBtn')!.onclick = () => el.redo();

// Batch operations
document.getElementById('deleteSelectedBtn')!.onclick = () => el.deleteSelected();
el.addEventListener('selectionchanged', (e: CustomEvent) => {
  console.log('Selected:', e.detail.selectedIndices);
});
```

### 4.3 Styling Examples

```css
/* External styling via CSS parts */
ck-editable-array::part(root) {
  border: 2px solid #333;
  border-radius: 8px;
  padding: 16px;
}

ck-editable-array::part(rows) {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

ck-editable-array::part(add-button) {
  margin-top: 16px;
}

ck-editable-array::part(modal) {
  background: rgba(0, 0, 0, 0.6);
}

ck-editable-array::part(modal-surface) {
  max-width: 600px;
  border-radius: 12px;
}

/* CSS Custom Properties */
ck-editable-array {
  --ck-error-color: #e74c3c;
  --ck-border-radius: 8px;
  --ck-row-padding: 16px;
  --ck-focus-color: #3498db;
  --ck-disabled-opacity: 0.4;
}
```

### 4.4 Framework Integration

```tsx
// React example with ref
import { useRef, useEffect, useState } from 'react';
import '@colmkenna/ck-editable-array';

interface Person {
  name: string;
  email: string;
}

function PeopleEditor() {
  const ref = useRef<HTMLElement>(null);
  const [people, setPeople] = useState<Person[]>([]);

  useEffect(() => {
    const el = ref.current as any;
    if (!el) return;

    el.data = people;
    el.schema = {
      required: ['name', 'email'],
      properties: {
        name: { minLength: 2 },
        email: { minLength: 5 }
      }
    };

    const handler = (e: CustomEvent<{ data: Person[] }>) => {
      setPeople(e.detail.data);
    };
    el.addEventListener('datachanged', handler);
    return () => el.removeEventListener('datachanged', handler);
  }, [people]);

  return (
    <ck-editable-array ref={ref}>
      <template slot="display">
        <div>
          <span data-bind="name"></span>
          <button data-action="toggle">Edit</button>
        </div>
      </template>
      <template slot="edit">
        <div>
          <input data-bind="name" />
          <button data-action="save">Save</button>
          <button data-action="cancel">Cancel</button>
        </div>
      </template>
    </ck-editable-array>
  );
}
```

---

## 5. Internal Design & Architecture

### 5.1 File Structure & Dependencies

```
src/components/ck-editable-array/
├── ck-editable-array.ts    # Main component class (1760 lines)
│   ├── imports: ./types, ./validation-manager, ./dom-renderer
│   └── exports: CkEditableArray (default)
├── dom-renderer.ts         # DOM rendering and event binding (490 lines)
│   └── imports: ./types
├── validation-manager.ts   # Schema validation logic (220 lines)
│   └── imports: ./types
└── types.ts               # TypeScript interfaces and constants (105 lines)
    └── exports: interfaces, types, CONSTANTS

No external runtime dependencies (pure vanilla Web Component)
```

### 5.2 State Management

**State Model:**

| Property | Type | Purpose |
|----------|------|---------|
| `_data` | `EditableRow[]` | Primary data store with internal markers |
| `_rowKeys` | `string[]` | Stable keys for keyed rendering (reconciliation) |
| `_nextId` | `number` | Counter for unique key generation |
| `_schema` | `ValidationSchema \| null` | Active validation rules |
| `_i18n` | `I18nMessages \| undefined` | Localized error messages |
| `_newItemFactory` | `() => EditableRow` | Factory for creating new rows |
| `_history` | `EditableRow[][]` | Undo/redo history stack |
| `_historyIndex` | `number` | Current position in history |
| `_selectedIndices` | `Set<number>` | Batch selection tracking |
| `_styleObserver` | `MutationObserver \| null` | Watches style slot changes |
| `_hasError` / `_lastError` | `boolean` / `Error \| null` | Error boundary state |

**Internal Row Markers (stripped from public API):**
- `editing: boolean` — Row is in edit mode
- `deleted: boolean` — Row is soft-deleted
- `__originalSnapshot: Record<string, unknown>` — Snapshot for cancel/rollback
- `__isNew: boolean` — Row was just added (removed entirely on cancel)

**State Flow:**
```
User Action → Handler → Clone Data → Mutate Clone → Assign to _data
    → render() → Update Shadow DOM → Dispatch Event
```

### 5.3 Lifecycle & Rendering

**Construction (`constructor`, lines 72-162):**
1. Initialize `DomRenderer` with `this` as context
2. Attach open Shadow DOM if not present
3. Create shadow DOM structure:
   - Base `<style>` with CSS custom properties and utility classes
   - Root container `[part="root"]`
   - Rows container `[part="rows"]`
   - Add button container `[part="add-button"]`
   - Modal overlay and surface for modal-edit mode

**Connection (`connectedCallback`, lines 813-820):**
1. `mirrorStyles()` — Clone `<style slot="styles">` into shadow DOM
2. `observeStyleChanges()` — Set up MutationObserver for style slot
3. `render()` — Initial render

**Updates (`attributeChangedCallback`, lines 831-845):**
- Observed: `name`, `readonly`, `modal-edit`
- Triggers re-render when connected and value changes

**Disconnection (`disconnectedCallback`, lines 822-829):**
- Disconnect MutationObserver to prevent leaks

**Rendering Strategy:**
- `DomRenderer.render()` orchestrates all DOM updates
- Uses keyed rendering with stable row keys for efficient updates
- Creates display and edit row elements per data item
- AbortController per row element for event listener cleanup
- Modal overlay rendered separately when `modal-edit` enabled

### 5.4 Data Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│ INPUT                                                                    │
│  • el.data = [...]          → cloneRow() each → _data                   │
│  • el.schema = {...}        → direct assignment → _schema               │
│  • User clicks Add          → handleAddClick() → new row with editing   │
│  • User clicks Toggle       → handleToggleClick() → snapshot + editing  │
│  • User types in input      → commitRowValue() → update _data           │
│  • User clicks Save         → validateRow() → exitEditMode → datachanged│
│  • User clicks Cancel       → restoreFromSnapshot() → remove if __isNew │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ PROCESSING                                                               │
│  • ValidationManager.validateRow(row, schema, i18n)                     │
│  • cloneRow() — Deep clone via JSON.parse(JSON.stringify())             │
│  • resolveBindingValue() — Navigate dot-notation paths                  │
│  • pushToHistory() — Track undo/redo                                    │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ RENDER (DomRenderer)                                                     │
│  • Get templates from light DOM                                         │
│  • Clone template for each row                                          │
│  • bindDataToNode() — Set values, attach listeners                      │
│  • setupEventListeners() — Action button handlers                       │
│  • updateBoundNodes() — Targeted updates without full re-render         │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ OUTPUT                                                                   │
│  • CustomEvent('datachanged', { detail: { data } })                     │
│  • CustomEvent('selectionchanged', { detail: { selectedIndices } })     │
│  • CustomEvent('beforetogglemode/aftertogglemode', { detail })          │
│  • Updated Shadow DOM with bound values                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

### 5.5 Side Effects & External Interactions

**Shadow DOM Boundary Crossings:**
- Reads templates from light DOM (`querySelector('template[slot="display"]')`)
- Reads styles from light DOM (`querySelectorAll('style[slot="styles"]')`)
- Clones light DOM content into shadow DOM

**Observers:**
- `MutationObserver` on light DOM for style slot changes (`_styleObserver`)
- Observes: `childList`, `characterData`, `subtree`
- Cleanup in `disconnectedCallback`

**Event Listeners:**
- `AbortController` pattern for row element listeners
- Aborted when rows are removed or re-rendered
- Stored in `_rowControllers` Map keyed by element key

**Global Interactions:**
- `window.requestAnimationFrame` for focus management after save/cancel
- No other window/document listeners

**Timers:**
- None (synchronous rendering)

### 5.6 Error Handling

**Validation Strategies:**
- Schema-driven via `ValidationManager`
- Validates on `updateSaveButtonState()` call (after input changes)
- Validates required fields first, then property constraints
- Returns detailed `{ isValid, errors: Record<string, string[]> }`

**Error Reporting:**
- `handleError()` sets `_hasError`, `_lastError`, dispatches `rendererror` event
- Console logging when `debug = true`
- Error boundary state exposed via `hasError` / `lastError` getters

**Graceful Degradation:**
- Circular reference in data: Falls back to shallow copy with warning
- Invalid regex pattern in schema: Silently skips pattern validation
- Missing template: Returns `null`, row not rendered

---

## 6. TypeScript/JavaScript Specifics

### 6.1 Type Definitions

**Public Interfaces (from `types.ts`):**

```typescript
interface ValidationSchema {
  type?: string;
  required?: string[];
  properties?: Record<string, PropertySchema>;
}

interface PropertySchema {
  type?: 'string' | 'number' | 'boolean' | 'integer';
  minLength?: number;
  maxLength?: number;
  pattern?: string;
}

interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string[]>;
}

interface I18nMessages {
  required?: (field: string) => string;
  minLength?: (field: string, min: number) => string;
  maxLength?: (field: string, max: number) => string;
  pattern?: (field: string) => string;
  type?: (field: string, expectedType: string) => string;
}

type EditableRow = InternalRowData | string;

interface InternalRowData extends Record<string, unknown> {
  __key?: string;
  editing?: boolean;
  deleted?: boolean;
  __originalSnapshot?: Record<string, unknown>;
  __isNew?: boolean;
}
```

**Internal Context Interface (`EditableArrayContext`):**
- Defines the contract between `CkEditableArray` and `DomRenderer`
- Exposes methods and properties needed for rendering
- Enables dependency injection pattern

### 6.2 JS/TS Patterns

**Class-Based Component:**
- Single class `CkEditableArray extends HTMLElement`
- Static readonly constants for attribute/class names
- Private properties prefixed with `_`

**Delegation Pattern:**
- `DomRenderer` handles all DOM operations
- `ValidationManager` handles all validation (static methods)
- Main class orchestrates and manages state

**Immutability:**
- `cloneRow()` uses `JSON.parse(JSON.stringify())` for deep clone
- Fallback to shallow copy for circular references
- `toPublicRowData()` strips internal markers before exposure

**AbortController Pattern:**
- Each row element gets an `AbortController`
- Signal passed to `addEventListener` for automatic cleanup
- Controllers stored in `_rowControllers` Map

---

## 7. Performance & Optimization

### 7.1 Characteristics

**Render Cost:**
- O(n) where n = number of data items
- Creates 2 elements per row (display + edit) in inline mode
- Creates 1 element per row + 1 modal in modal-edit mode
- `updateBoundNodes()` for targeted updates avoids full re-render

**Memory Patterns:**
- History stack capped by `maxHistorySize` (default 50)
- Each history entry is a deep clone of entire data array
- AbortControllers cleaned up on row removal

**Bundle Impact:**
- ~25KB unminified, ~10KB minified (estimate)
- Zero runtime dependencies
- Tree-shakeable (ES modules)

**Initialization Cost:**
- Shadow DOM creation in constructor
- Template cloning on first render
- MutationObserver setup on connect

### 7.2 Strategies

**Keyed Rendering:**
- Stable row keys (`row-${_nextId++}`) for reconciliation
- Reuses existing DOM elements when data reorders
- Only removes elements for deleted data

**Targeted Updates:**
- `updateBoundNodes(rowIndex, key?)` updates specific bindings
- Avoids full re-render on input changes
- Full re-render only on structural changes (add, delete, reorder)

**Event Listener Cleanup:**
- AbortController pattern prevents listener accumulation
- Aborted on row removal or re-render

**History Trimming:**
- Automatic pruning when exceeding `maxHistorySize`
- Oldest entries removed first

---

## 8. Accessibility & Standards

### 8.1 A11y Features

**ARIA Attributes:**
- `aria-invalid="true"` on inputs with validation errors (`dom-renderer.ts:380-382`)
- `aria-describedby` links inputs to error messages (`dom-renderer.ts:396-404`)
- `aria-disabled="true"` on disabled buttons (`ck-editable-array.ts:1607-1609`)
- `aria-checked` on radio/checkbox inputs (`dom-renderer.ts:326, 345`)
- `aria-selected` on selected rows (`ck-editable-array.ts:624-625`)
- `aria-hidden` on modal overlay (`ck-editable-array.ts:151`)
- `aria-modal="true"` on modal surface (`ck-editable-array.ts:155`)
- `role="dialog"` on modal surface (`ck-editable-array.ts:154`)
- `role="alert" aria-live="polite"` for error summaries (user-provided)

**Keyboard Navigation:**
- Standard form navigation (Tab, Shift+Tab)
- Button activation via Enter/Space (native)
- Focus management: auto-focus first input on edit, restore focus on save/cancel
- `inert` attribute on locked rows prevents focus trapping

**Focus Management (`ck-editable-array.ts:1362-1368, 1437-1443`):**
```javascript
// On entering edit mode
window.requestAnimationFrame(() => {
  const editWrapper = shadowRoot.querySelector(`.edit-content[data-row="${rowIndex}"]`);
  const firstInput = editWrapper?.querySelector('input, textarea, select');
  firstInput?.focus();
});

// On save/cancel
window.requestAnimationFrame(() => {
  const toggleBtn = displayWrapper?.querySelector('[data-action="toggle"]');
  toggleBtn?.focus();
});
```

**Screen Reader Considerations:**
- Error messages linked via `aria-describedby`
- Error summaries via `[data-error-summary]` with `role="alert"`
- Text content binding uses `textContent` (not `innerHTML`) for safety

### 8.2 Web Standards Compliance

**Custom Elements v1:**
- Extends `HTMLElement`
- `static get observedAttributes()` implemented (`ck-editable-array.ts:68`)
- `connectedCallback`, `disconnectedCallback`, `attributeChangedCallback` implemented
- Registration: `customElements.define('ck-editable-array', CkEditableArray)` (`ck-editable-array.ts:1762`)

**Shadow DOM:**
- Open mode: `this.attachShadow({ mode: 'open' })` (`ck-editable-array.ts:79`)
- Proper encapsulation with CSS parts for external styling
- Style mirroring from light DOM slots

**Slots:**
- Named slots for templates and styles
- Slot content read via `querySelector` (not native slot projection)
- Templates cloned into shadow DOM

**Form Association:**
- `form` getter returns closest `<form>` element
- `value` property for JSON serialization
- `toFormData()` for FormData integration
- `checkValidity()` / `reportValidity()` for form validation API
- Note: Does not use `ElementInternals` (no `formAssociated = true`)

---

## 9. Browser Compatibility & Limitations

### 9.1 Support Matrix

| Browser | Minimum Version | Notes |
|---------|----------------|-------|
| Chrome | 53+ | Full support |
| Firefox | 63+ | Full support |
| Safari | 10.1+ | Full support |
| Edge | 79+ | Full support (Chromium-based) |

**Requirements:**
- Custom Elements v1
- Shadow DOM v1
- ES2020 features (optional chaining, nullish coalescing)
- `AbortController` API

**Polyfills:**
- [webcomponents polyfills](https://github.com/webcomponents/polyfills) for older browsers
- May need `AbortController` polyfill for IE11 (not officially supported)

### 9.2 Known Limitations

**Data Size:**
- Recommended limit: ~100 items for optimal performance
- History stack memory scales with data size × history depth
- No virtualization/windowing for large lists

**Circular References:**
- Deep cloning fails with circular references
- Falls back to shallow copy with console warning
- May cause unexpected behavior with complex object graphs

**Template Constraints:**
- Templates must be provided via light DOM slots
- Cannot dynamically change templates after initial render
- No template caching across component instances

**Form Integration:**
- Not a true form-associated custom element
- Does not participate in native form submission
- Requires manual `toFormData()` call or `value` property read

### 9.3 Common Pitfalls

**Mutating Data Directly:**
```javascript
// Wrong - mutations not detected
el.data[0].name = 'Changed';

// Correct - reassign to trigger update
const copy = [...el.data];
copy[0] = { ...copy[0], name: 'Changed' };
el.data = copy;
```

**Missing Slot Attributes:**
```html
<!-- Wrong - templates won't be found -->
<template>...</template>

<!-- Correct -->
<template slot="display">...</template>
<template slot="edit">...</template>
```

**Styles Not Applying:**
```html
<!-- Wrong - styles don't pierce shadow DOM -->
<style>.my-class { color: red; }</style>

<!-- Correct - use styles slot -->
<style slot="styles">.my-class { color: red; }</style>

<!-- Or use ::part() selectors from outside -->
<style>ck-editable-array::part(root) { ... }</style>
```

**Debounce Server Sync:**
```javascript
// datachanged fires on every keystroke in edit mode
// Debounce before sending to server
let timeout;
el.addEventListener('datachanged', (e) => {
  clearTimeout(timeout);
  timeout = setTimeout(() => {
    saveToServer(e.detail.data);
  }, 500);
});
```

---

## 10. Development & Testing Guidance

### 10.1 Key Test Scenarios

**Unit Tests (from test file survey):**
- `step1.render.test.ts` — Basic rendering and data binding
- `step2.public-api.test.ts` — Schema, factories, shadow DOM structure
- `step3.lifecycle-styles.test.ts` — connectedCallback, style mirroring
- `step4.rendering-row-modes.test.ts` — Display/edit mode switching
- `step5.add-button.test.ts` — Add button, exclusive locking
- `step6.save-cancel.test.ts` — Save/cancel, toggle events
- `step7.validation.test.ts` — Schema-driven validation (2000+ lines)
- `step8.cloning.test.ts` — Deep cloning, immutability guarantees
- `modal-edit.test.ts` — Modal overlay edit mode
- `undo-redo.test.ts` — History operations
- `form-integration.test.ts` — FormData, value property

**Integration Tests:**
- `accessibility.test.ts` — ARIA attributes, keyboard navigation
- `security.test.ts` — XSS protection via `textContent`
- `week4.i18n.test.ts` — Internationalization
- `week4.focus.test.ts` — Focus management
- `week5.css-vars.test.ts` — CSS custom properties
- `week5.circular.test.ts` — Circular reference handling

**Event Contract Tests:**
- Verify `datachanged` payload is cloned
- Verify `beforetogglemode` is cancelable
- Verify events bubble and are composed

**A11y Tests:**
- `aria-invalid` set on invalid inputs
- `aria-describedby` links to error elements
- Focus moves to first input on edit
- Focus restores to toggle button on save/cancel

### 10.2 Dev Workflow

**Local Development:**
```powershell
# Install dependencies
npm install

# Run tests in watch mode
npm run test:watch

# Build with watch
npm run dev

# Serve examples
npm run serve
```

**Build & Bundling:**
```powershell
# Production build (UMD, ESM, minified)
npm run build

# Type checking
npm run type-check
npm run type-check:tests
```

**Debugging:**
```javascript
// Enable debug mode for console logging
el.debug = true;

// Access shadow root in DevTools
document.querySelector('ck-editable-array').shadowRoot

// Check internal state
el.internalData  // @internal but accessible
el.editingRowIndex
el.canUndo / el.canRedo
```

**Test Utilities (`tests/test-utils.ts`):**
- `waitForRender()` — Wait for component to render
- `getRow()` — Get row element by index
- `simulateInput()` — Simulate input events

---

## Reviewer Checklist

- [x] All sections 1–10 present
- [x] Distinguish attributes vs properties; reflection documented
- [x] Events include `detail` typing and bubble/composed/cancelable flags
- [x] Slots, CSS custom properties, and shadow parts enumerated
- [x] Lifecycle methods mapped and cited with file:lines
- [x] A11y: roles, keyboard map, focus handling described
- [x] Perf and cleanup (observers/listeners) accounted for
- [x] Known limitations/pitfalls populated
- [x] Missing Information Protocol: N/A (all data available)

---

*Generated via static analysis of source files in `src/components/ck-editable-array/`*
