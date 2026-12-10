import { createSession, storeSession } from '../data.js';

export default {
  name: 'signin-page-component',
  setup() {
    const sessionStore = Vue.inject('sessionStore');
    const form = Vue.reactive({
      phone: '',
      password: '',
      error: '',
      isSubmitting: false,
    });

    async function submit() {
      if (form.isSubmitting) return;
      form.error = '';
      form.isSubmitting = true;
      try {
        const session = await createSession({ phone: form.phone, password: form.password });
        storeSession(session);
        sessionStore.token = session.token;
        sessionStore.driver_id = session.driver_id;
        form.password = '';
        const car = await (await import('../data.js')).getOwnedCar();
        window.location.hash = car ? '#/car' : '#/car/setup';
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
        <h1 class="h2 mb-2">Sign in</h1>
        <p class="signup-notice mb-4">Simulation only. Use fictional account details.</p>
        <form @submit.prevent="submit" novalidate>
          <div class="mb-3">
            <label class="form-label" for="signin-phone">Phone number</label>
            <input id="signin-phone" v-model="form.phone" class="form-control" type="tel" autocomplete="tel">
          </div>
          <div class="mb-3">
            <label class="form-label" for="signin-password">Password</label>
            <input id="signin-password" v-model="form.password" class="form-control" type="password" autocomplete="current-password">
          </div>
          <p v-if="form.error" class="signup-field-error" role="alert">{{ form.error }}</p>
          <button class="vmt-primary-button btn" type="submit" :disabled="form.isSubmitting">
            {{ form.isSubmitting ? 'Loading...' : 'Sign in' }}
          </button>
          <router-link class="vmt-secondary-button btn ms-2" to="/sign-up">Create account</router-link>
          <router-link class="vmt-secondary-button btn ms-2" to="/reset-password">Forgot password</router-link>
        </form>
      </div>
    </section>
  `,
};
