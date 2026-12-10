import {
  getReminderSettings,
  getReminderLog,
  updateReminderSettings,
} from '../data.js';

export default {
  name: 'reminders-page-component',
  setup() {
    const form = Vue.reactive({
      enabled: false,
      email: '',
      error: '',
      success: '',
      isSubmitting: false,
    });
    const log = Vue.reactive({ entries: getReminderLog() });

    getReminderSettings()
      .then((settings) => {
        if (settings) {
          form.enabled = settings.reminders_enabled;
          form.email = settings.email;
        }
      })
      .catch((error) => { form.error = error.message; });

    async function submit() {
      if (form.isSubmitting) return;
      form.error = form.success = '';
      form.isSubmitting = true;
      try {
        await updateReminderSettings(form.enabled, form.email);
        form.success = 'Reminder preferences saved.';
      } catch (error) {
        form.error = error.message;
      } finally {
        form.isSubmitting = false;
      }
    }

    function refreshLog() {
      log.entries = getReminderLog();
    }

    return { form, log, submit, refreshLog };
  },
  template: /* html */ `
    <section class="container py-4 signup-page">
      <div class="signup-card">
        <h1 class="h2 mb-3">Reminder preferences</h1>
        <p class="signup-notice">Simulation only. Reminder emails are recorded in this app and are not sent.</p>
        <form @submit.prevent="submit" novalidate>
          <div class="form-check mb-3">
            <input id="reminders-enabled" v-model="form.enabled" class="form-check-input" type="checkbox">
            <label class="form-check-label" for="reminders-enabled">Turn on reminders</label>
          </div>
          <label class="form-label" for="reminder-email">Email address</label>
          <input id="reminder-email" v-model="form.email" class="form-control" type="email" autocomplete="email" :aria-invalid="Boolean(form.error)">
          <p v-if="form.error" class="signup-field-error" role="alert">{{ form.error }}</p>
          <p v-if="form.success" class="mb-0 mt-3" role="status">{{ form.success }}</p>
          <button class="vmt-primary-button btn mt-3" type="submit" :disabled="form.isSubmitting">
            {{ form.isSubmitting ? 'Saving...' : 'Save preferences' }}
          </button>
        </form>
        <button class="vmt-secondary-button btn mt-3" type="button" @click="refreshLog">Refresh reminder log</button>
        <h2 class="h4 mt-4">Reminder log</h2>
        <p v-if="log.entries.length === 0">No reminder notifications have been recorded.</p>
        <div v-else class="maintenance-list">
          <article v-for="entry in log.entries" :key="entry.id" class="maintenance-card">
            <p class="mb-1"><strong>{{ entry.task_name }}</strong></p>
            <p class="mb-0">Simulated reminder for {{ entry.email }}</p>
          </article>
        </div>
      </div>
    </section>
  `,
};
