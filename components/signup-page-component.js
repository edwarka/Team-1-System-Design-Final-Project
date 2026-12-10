import { createDriver, createSession, getOwnedCar, storeSession } from '../data.js';

const SESSION_FAILURE_MESSAGE = "Your account was created, but you're not signed in yet.";
const SUCCESS_MESSAGE = "You're signed in to a new account. No car has been saved yet.";

export default {
  name: 'signup-page-component',
  setup() {
    const sessionStore = Vue.inject('sessionStore');
    if (!sessionStore) {
      throw new Error('The sign-up page requires the app session store.');
    }

    const form = Vue.reactive({
      phone: '',
      password: '',
      phoneError: '',
      passwordError: '',
      formError: '',
      isSubmitting: false,
      sessionFailed: false,
      success: false,
    });

    async function submit() {
      if (form.isSubmitting || form.sessionFailed || form.success) {
        return;
      }

      form.phoneError = '';
      form.passwordError = '';
      form.formError = '';
      form.isSubmitting = true;

      try {
        await createDriver({
          phone: form.phone,
          password: form.password,
        });
      } catch (error) {
        if (error.field === 'phone') {
          form.phoneError = error.message;
        } else if (error.field === 'password') {
          form.passwordError = error.message;
        } else {
          form.formError = error.message || 'There was a problem creating your account.';
          console.error('Account creation failed.');
        }
        form.isSubmitting = false;
        return;
      }

      try {
        const session = await createSession({
          phone: form.phone,
          password: form.password,
        });
        sessionStore.token = session.token;
        sessionStore.driver_id = session.driver_id;
        storeSession(session);
        form.password = '';
        form.success = true;
        const car = await getOwnedCar();
        window.setTimeout(() => {
          window.location.hash = car ? '#/car' : '#/car/setup';
        }, 100);
      } catch (error) {
        sessionStore.token = null;
        sessionStore.driver_id = null;
        form.password = '';
        form.sessionFailed = true;
        console.error('Session creation failed after account creation.');
      } finally {
        form.isSubmitting = false;
      }
    }

    return {
      form,
      submit,
      sessionFailureMessage: SESSION_FAILURE_MESSAGE,
      successMessage: SUCCESS_MESSAGE,
    };
  },
  template: /* html */ `
    <section class="container py-4 signup-page">
      <div class="signup-card">
        <h1 class="h2 mb-2">Create your account</h1>
        <p class="mb-3">Sign up with a phone number and a password.</p>
        <p class="signup-notice mb-4">
          Simulation only. Use a fictional phone number and password; do not use a real password.
        </p>

        <div v-if="form.sessionFailed" class="signup-message" role="alert">
          <p>{{ sessionFailureMessage }}</p>
          <router-link class="vmt-secondary-button btn" to="/sign-in">Sign in</router-link>
        </div>

        <div v-else-if="form.success" class="signup-message" role="status">
          <p class="mb-0">{{ successMessage }}</p>
        </div>

        <form v-else @submit.prevent="submit" novalidate>
          <div class="mb-3">
            <label class="form-label" for="signup-phone">Phone number</label>
            <input
              id="signup-phone"
              v-model="form.phone"
              class="form-control"
              type="tel"
              autocomplete="tel"
              :aria-describedby="form.phoneError ? 'signup-phone-error' : 'signup-phone-help'"
              :aria-invalid="Boolean(form.phoneError)">
            <p v-if="form.phoneError" id="signup-phone-error" class="signup-field-error" role="alert">
              {{ form.phoneError }}
            </p>
            <p v-else id="signup-phone-help" class="signup-help mb-0">
              Spaces, dashes, dots and parentheses are ignored.
            </p>
          </div>

          <div class="mb-3">
            <label class="form-label" for="signup-password">Password</label>
            <input
              id="signup-password"
              v-model="form.password"
              class="form-control"
              type="password"
              autocomplete="new-password"
              :aria-describedby="form.passwordError ? 'signup-password-error' : 'signup-password-help'"
              :aria-invalid="Boolean(form.passwordError)">
            <p v-if="form.passwordError" id="signup-password-error" class="signup-field-error" role="alert">
              {{ form.passwordError }}
            </p>
            <p v-else id="signup-password-help" class="signup-help mb-0">
              Use at least 8 characters.
            </p>
          </div>

          <p v-if="form.formError" class="signup-field-error" role="alert">
            {{ form.formError }}
          </p>

          <button
            class="vmt-primary-button btn"
            type="submit"
            :disabled="form.isSubmitting">
            {{ form.isSubmitting ? 'Saving...' : 'Create account' }}
          </button>
        </form>
      </div>
    </section>
  `,
};
