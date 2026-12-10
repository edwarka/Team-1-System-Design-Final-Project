import { getOwnedCar, updateCarMileage } from '../data.js';

export default {
  name: 'mileage-page-component',
  setup() {
    const form = Vue.reactive({ mileage: '', error: '', success: '', isSubmitting: false });
    async function submit() {
      if (form.isSubmitting) return;
      form.error = form.success = '';
      form.isSubmitting = true;
      try {
        const car = await getOwnedCar();
        if (!car) throw new Error('Please sign in and save a car.');
        await updateCarMileage(car.id, form.mileage);
        form.success = 'Mileage updated.';
      } catch (error) {
        form.error = error.message;
      } finally {
        form.isSubmitting = false;
      }
    }
    return { form, submit };
  },
  template: /* html */ `
    <section class="container py-4 signup-page">
      <div class="signup-card">
        <h1 class="h2 mb-3">Update mileage</h1>
        <form @submit.prevent="submit" novalidate>
          <label class="form-label" for="current-mileage">Current mileage</label>
          <input id="current-mileage" v-model="form.mileage" class="form-control" inputmode="numeric" :aria-invalid="Boolean(form.error)">
          <p v-if="form.error" class="signup-field-error" role="alert">{{ form.error }}</p>
          <p v-if="form.success" class="mb-3" role="status">{{ form.success }}</p>
          <button class="vmt-primary-button btn mt-3" type="submit" :disabled="form.isSubmitting">Update mileage</button>
        </form>
      </div>
    </section>
  `,
};
