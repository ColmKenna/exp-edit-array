/**
 * @file form-associated.test.ts
 * @description Tests for Form-Associated Custom Elements (FACE) functionality
 * TDD RED Phase: Writing failing tests first for native form participation
 *
 * Form-Associated Custom Elements allow web components to participate in
 * native HTML form submission, validation, and reset behaviors.
 *
 * NOTE: jsdom has limited support for FACE. The ElementInternals object exists
 * but many methods (setFormValue, setValidity, etc.) are not implemented.
 * These tests verify our implementation code paths work correctly.
 *
 * References:
 * - https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals
 * - https://web.dev/articles/more-capable-form-controls
 */

/* global HTMLFormElement, FormData, SubmitEvent */

import { CkEditableArray } from '../../src/components/ck-editable-array/ck-editable-array';

// Register the custom element if not already registered
if (!customElements.get('ck-editable-array')) {
  customElements.define('ck-editable-array', CkEditableArray);
}

// Helper to check if FACE methods are available in the environment
const hasFaceSupport = (): boolean => {
  const el = document.createElement('ck-editable-array') as CkEditableArray;
  return typeof el._internals.setFormValue === 'function';
};

describe('Form-Associated Custom Elements', () => {
  let el: CkEditableArray;
  let form: HTMLFormElement;

  function setup(): CkEditableArray {
    form = document.createElement('form');
    const element = document.createElement(
      'ck-editable-array'
    ) as CkEditableArray;
    element.setAttribute('name', 'items');
    element.innerHTML = `
      <template slot="display">
        <span data-bind="name"></span>
        <button type="button" data-action="toggle">Edit</button>
      </template>
      <template slot="edit">
        <input data-bind="name" />
        <button type="button" data-action="save">Save</button>
        <button type="button" data-action="cancel">Cancel</button>
      </template>
    `;
    form.appendChild(element);
    document.body.appendChild(form);
    return element;
  }

  beforeEach(() => {
    el = setup();
  });

  afterEach(() => {
    if (form.parentNode) {
      document.body.removeChild(form);
    }
  });

  // ============================================================================
  // STATIC PROPERTY TESTS
  // ============================================================================

  describe('Static formAssociated Property', () => {
    it('should have static formAssociated property set to true', () => {
      expect(CkEditableArray.formAssociated).toBe(true);
    });

    it('should be recognized as a form-associated element via closest form', () => {
      // Use the legacy form property which uses closest()
      // Since jsdom doesn't fully support FACE, internals.form may be undefined
      expect(el.form === form || el.closest('form') === form).toBe(true);
    });
  });

  // ============================================================================
  // ELEMENT INTERNALS TESTS
  // ============================================================================

  describe('ElementInternals', () => {
    it('should have _internals property after construction', () => {
      expect(el._internals).toBeDefined();
    });

    it('should be an ElementInternals instance', () => {
      // ElementInternals exists in jsdom
      expect(el._internals.constructor.name).toBe('ElementInternals');
    });
  });

  // ============================================================================
  // FORM VALUE TESTS (Implementation paths)
  // ============================================================================

  describe('Form Value Methods', () => {
    it('should have value getter returning JSON string', () => {
      el.data = [{ name: 'Alice' }];
      expect(el.value).toBe('[{"name":"Alice"}]');
    });

    it('should have value setter parsing JSON', () => {
      el.value = '[{"name":"Bob"}]';
      expect((el.data[0] as { name: string }).name).toBe('Bob');
    });

    it('should handle invalid JSON in value setter gracefully', () => {
      el.data = [{ name: 'Alice' }];
      el.value = 'invalid json';
      // Should keep existing data
      expect((el.data[0] as { name: string }).name).toBe('Alice');
    });

    it('should have toFormData method', () => {
      expect(typeof el.toFormData).toBe('function');
    });

    it('should serialize data to FormData', () => {
      el.data = [{ name: 'Alice' }, { name: 'Bob' }];
      const formData = el.toFormData();
      expect(formData.get('items[0][name]')).toBe('Alice');
      expect(formData.get('items[1][name]')).toBe('Bob');
    });

    it('should have toJSON method', () => {
      el.data = [{ name: 'Alice' }];
      expect(el.toJSON()).toBe('[{"name":"Alice"}]');
    });
  });

  // ============================================================================
  // VALIDATION TESTS (Internal validation)
  // ============================================================================

  describe('Validation Methods', () => {
    it('should have checkValidity method', () => {
      expect(typeof el.checkValidity).toBe('function');
    });

    it('should return true from checkValidity when data is valid', () => {
      el.data = [{ name: 'Alice' }];
      expect(el.checkValidity()).toBe(true);
    });

    it('should return false from checkValidity when validation fails', () => {
      el.schema = {
        required: ['name'],
        properties: { name: { minLength: 2 } },
      };
      el.data = [{ name: '' }];
      expect(el.checkValidity()).toBe(false);
    });

    it('should have reportValidity method', () => {
      expect(typeof el.reportValidity).toBe('function');
    });

    it('should return true from reportValidity when data is valid', () => {
      el.data = [{ name: 'Alice' }];
      expect(el.reportValidity()).toBe(true);
    });

    it('should return false from reportValidity when validation fails', () => {
      el.schema = {
        required: ['name'],
        properties: { name: { minLength: 2 } },
      };
      el.data = [{ name: '' }];
      expect(el.reportValidity()).toBe(false);
    });
  });

  // ============================================================================
  // FORM LIFECYCLE CALLBACKS
  // ============================================================================

  describe('Form Lifecycle Callbacks', () => {
    describe('formResetCallback', () => {
      it('should have formResetCallback method', () => {
        expect(typeof el.formResetCallback).toBe('function');
      });

      it('should restore initial data when formResetCallback is called', () => {
        const initialData = [{ name: 'Initial' }];
        el.data = initialData;

        // Modify data
        el.data = [{ name: 'Modified' }];
        expect((el.data[0] as { name: string }).name).toBe('Modified');

        // Call formResetCallback directly (since jsdom doesn't trigger it)
        el.formResetCallback();

        // Should restore to initial
        expect((el.data[0] as { name: string }).name).toBe('Initial');
      });

      it('should restore to first assigned data as initial state', () => {
        // Create fresh element without setting data initially
        const freshEl = document.createElement('ck-editable-array') as CkEditableArray;
        freshEl.setAttribute('name', 'fresh');
        form.appendChild(freshEl);

        // Set initial data
        freshEl.data = [{ name: 'Initial' }];

        // Modify data
        freshEl.data = [{ name: 'Modified' }];
        expect((freshEl.data[0] as { name: string }).name).toBe('Modified');

        // Reset - should restore to initial data (first assignment)
        freshEl.formResetCallback();

        expect((freshEl.data[0] as { name: string }).name).toBe('Initial');
        form.removeChild(freshEl);
      });
    });

    describe('formDisabledCallback', () => {
      it('should have formDisabledCallback method', () => {
        expect(typeof el.formDisabledCallback).toBe('function');
      });

      it('should set disabled attribute when formDisabledCallback(true) is called', () => {
        el.formDisabledCallback(true);
        expect(el.hasAttribute('disabled')).toBe(true);
      });

      it('should remove disabled attribute when formDisabledCallback(false) is called', () => {
        el.setAttribute('disabled', '');
        el.formDisabledCallback(false);
        expect(el.hasAttribute('disabled')).toBe(false);
      });
    });

    describe('formAssociatedCallback', () => {
      it('should have formAssociatedCallback method', () => {
        expect(typeof el.formAssociatedCallback).toBe('function');
      });

      it('should accept form parameter without error', () => {
        expect(() => el.formAssociatedCallback(form)).not.toThrow();
      });

      it('should accept null without error', () => {
        expect(() => el.formAssociatedCallback(null)).not.toThrow();
      });
    });

    describe('formStateRestoreCallback', () => {
      it('should have formStateRestoreCallback method', () => {
        expect(typeof el.formStateRestoreCallback).toBe('function');
      });

      it('should restore data from JSON string state', () => {
        el.formStateRestoreCallback('[{"name":"Restored"}]', 'restore');
        expect((el.data[0] as { name: string }).name).toBe('Restored');
      });

      it('should handle autocomplete mode', () => {
        el.formStateRestoreCallback('[{"name":"Auto"}]', 'autocomplete');
        expect((el.data[0] as { name: string }).name).toBe('Auto');
      });

      it('should ignore invalid JSON state', () => {
        el.data = [{ name: 'Original' }];
        el.formStateRestoreCallback('invalid json', 'restore');
        expect((el.data[0] as { name: string }).name).toBe('Original');
      });

      it('should ignore null state', () => {
        el.data = [{ name: 'Original' }];
        el.formStateRestoreCallback(null, 'restore');
        expect((el.data[0] as { name: string }).name).toBe('Original');
      });
    });
  });

  // ============================================================================
  // DISABLED STATE HANDLING
  // ============================================================================

  describe('Disabled State', () => {
    it('should respect disabled attribute', () => {
      el.setAttribute('disabled', '');
      expect(el.hasAttribute('disabled')).toBe(true);
    });

    it('should handle disabled attribute in observed attributes', () => {
      expect(CkEditableArray.observedAttributes).toContain('disabled');
    });
  });

  // ============================================================================
  // NAME ATTRIBUTE HANDLING
  // ============================================================================

  describe('Name Attribute', () => {
    it('should use name attribute in toFormData', () => {
      el.setAttribute('name', 'myArray');
      el.data = [{ name: 'Test' }];
      const formData = el.toFormData();
      expect(formData.has('myArray[0][name]')).toBe(true);
    });

    it('should default to "items" in toFormData when no name', () => {
      el.removeAttribute('name');
      el.data = [{ name: 'Test' }];
      const formData = el.toFormData();
      expect(formData.has('items[0][name]')).toBe(true);
    });

    it('should have name in observed attributes', () => {
      expect(CkEditableArray.observedAttributes).toContain('name');
    });
  });

  // ============================================================================
  // BROWSER FACE SUPPORT TESTS (Only run if supported)
  // ============================================================================

  describe('Browser FACE Support (conditional)', () => {
    const faceSupported = hasFaceSupport();

    (faceSupported ? it : it.skip)(
      'should have setFormValue method on _internals',
      () => {
        expect(typeof el._internals.setFormValue).toBe('function');
      }
    );

    (faceSupported ? it : it.skip)(
      'should have setValidity method on _internals',
      () => {
        expect(typeof el._internals.setValidity).toBe('function');
      }
    );

    (faceSupported ? it : it.skip)(
      'should have validity property on _internals',
      () => {
        expect(el._internals.validity).toBeDefined();
      }
    );

    (faceSupported ? it : it.skip)(
      'should have validationMessage property on _internals',
      () => {
        expect(el._internals.validationMessage).toBeDefined();
      }
    );

    (faceSupported ? it : it.skip)(
      'should have willValidate property on _internals',
      () => {
        expect(el._internals.willValidate).toBeDefined();
      }
    );

    (faceSupported ? it : it.skip)(
      'should include value in FormData from internals',
      () => {
        el.data = [{ name: 'Alice' }];
        const formData = new FormData(form);
        expect(formData.get('items')).not.toBeNull();
      }
    );
  });
});

