import { createCar } from '../data.js';

export default {
  name: 'car-setup-page-component',
  setup() {
    const form = Vue.reactive({
      make: '',
      model: '',
      year: '',
      mileage: '',
      makeError: '',
      modelError: '',
      yearError: '',
      mileageError: '',
      formError: '',
      isSubmitting: false,
    });

    async function submit() {
      if (form.isSubmitting) return;
      form.makeError = form.modelError = form.yearError = form.mileageError = form.formError = '';
      form.isSubmitting = true;
      try {
        await createCar({
          make: form.make,
          model: form.model,
          year: form.year,
          mileage: form.mileage,
        });
        window.location.hash = '#/car';
      } catch (error) {
        if (error.field) form[`${error.field}Error`] = error.message;
        else form.formError = error.message;
      } finally {
        form.isSubmitting = false;
      }
    }

    return { form, submit };
  },
  template: /* html */ `
    <section class="container py-4 signup-page">
      <div class="signup-card">
        <h1 class="h2 mb-2">Set up your car</h1>
        <form @submit.prevent="submit" novalidate>
          <div class="mb-3">
            <label class="form-label" for="car-make">Make</label>
            <input id="car-make" v-model="form.make" class="form-control" :aria-invalid="Boolean(form.makeError)">
            <p v-if="form.makeError" class="signup-field-error" role="alert">{{ form.makeError }}</p>
          </div>
          <div class="mb-3">
            <label class="form-label" for="car-model">Model</label>
            <input id="car-model" v-model="form.model" class="form-control" :aria-invalid="Boolean(form.modelError)">
            <p v-if="form.modelError" class="signup-field-error" role="alert">{{ form.modelError }}</p>
          </div>
          <div class="mb-3">
            <label class="form-label" for="car-year">Year</label>
            <input id="car-year" v-model="form.year" class="form-control" inputmode="numeric" :aria-invalid="Boolean(form.yearError)">
            <p v-if="form.yearError" class="signup-field-error" role="alert">{{ form.yearError }}</p>
          </div>
          <div class="mb-3">
            <label class="form-label" for="car-mileage">Mileage</label>
            <input id="car-mileage" v-model="form.mileage" class="form-control" inputmode="numeric" :aria-invalid="Boolean(form.mileageError)">
            <p v-if="form.mileageError" class="signup-field-error" role="alert">{{ form.mileageError }}</p>
          </div>
          <p v-if="form.formError" class="signup-field-error" role="alert">{{ form.formError }}</p>
          <button class="vmt-primary-button btn" type="submit" :disabled="form.isSubmitting">
            {{ form.isSubmitting ? 'Saving...' : 'Save my car' }}
          </button>
        </form>
      </div>
    </section>
  `,
};
