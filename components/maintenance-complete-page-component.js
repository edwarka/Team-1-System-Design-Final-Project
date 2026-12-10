import { createCompletion, getOwnedCar, getMaintenanceTask } from '../data.js';

export default {
  name: 'maintenance-complete-page-component',
  props: ['taskId'],
  setup(props) {
    const form = Vue.reactive({
      date: '',
      mileage: '',
      dateError: '',
      mileageError: '',
      formError: '',
      isSubmitting: false,
      success: '',
    });

    async function submit() {
      if (form.isSubmitting) return;
      form.dateError = form.mileageError = form.formError = form.success = '';
      form.isSubmitting = true;
      try {
        const car = await getOwnedCar();
        if (!car) throw new Error('Please sign in and save a car.');
        const task = await getMaintenanceTask(props.taskId);
        const result = await createCompletion(car.id, {
          schedule_id: props.taskId,
          completed_date: form.date,
          completed_mileage: form.mileage,
        });
        form.success = `Saved. Next ${task.task_name.toLowerCase()} due at ${result.next_due.due_mileage.toLocaleString('en-US')} miles.`;
      } catch (error) {
        if (error.field === 'completed_date') form.dateError = error.message;
        else if (error.field === 'completed_mileage') form.mileageError = error.message;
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
        <h1 class="h2 mb-3">Mark maintenance as done</h1>
        <form v-if="!form.success" @submit.prevent="submit" novalidate>
          <div class="mb-3">
            <label class="form-label" for="completion-date">Completion date</label>
            <input id="completion-date" v-model="form.date" type="date" class="form-control" :aria-invalid="Boolean(form.dateError)">
            <p v-if="form.dateError" class="signup-field-error" role="alert">{{ form.dateError }}</p>
          </div>
          <div class="mb-3">
            <label class="form-label" for="completion-mileage">Mileage</label>
            <input id="completion-mileage" v-model="form.mileage" inputmode="numeric" class="form-control" :aria-invalid="Boolean(form.mileageError)">
            <p v-if="form.mileageError" class="signup-field-error" role="alert">{{ form.mileageError }}</p>
          </div>
          <p v-if="form.formError" class="signup-field-error" role="alert">{{ form.formError }}</p>
          <button class="vmt-primary-button btn" type="submit" :disabled="form.isSubmitting">
            {{ form.isSubmitting ? 'Saving...' : 'Mark as done' }}
          </button>
        </form>
        <p v-else class="mb-0" role="status">{{ form.success }}</p>
      </div>
    </section>
  `,
};
