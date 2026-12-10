import { requestPasswordReset, resetPassword } from '../data.js';

export default {
  name: 'reset-password-page-component',
  setup() {
    const form = Vue.reactive({ phone: '', code: '', password: '', shownCode: '', error: '', success: '', step: 1, isSubmitting: false });
    async function request() {
      form.error = '';
      form.isSubmitting = true;
      try {
        const result = await requestPasswordReset(form.phone);
        form.shownCode = result.code || '';
        form.error = result.code ? '' : "That code didn't work. Request a new one.";
        if (result.code) form.step = 2;
      } finally {
        form.isSubmitting = false;
      }
    }
    async function submit() {
      form.error = '';
      form.isSubmitting = true;
      try {
        await resetPassword(form.code, form.password);
        form.success = 'Password changed.';
      } catch (error) {
        form.error = error.message;
      } finally {
        form.isSubmitting = false;
      }
    }
    return { form, request, submit };
  },
  template: /* html */ `
    <section class="container py-4 signup-page">
      <div class="signup-card">
        <h1 class="h2 mb-3">Reset password</h1>
        <p class="signup-notice">Simulation only. The reset code is shown here instead of being texted.</p>
        <form v-if="form.step === 1" @submit.prevent="request" novalidate>
          <label class="form-label" for="reset-phone">Phone number</label>
          <input id="reset-phone" v-model="form.phone" class="form-control" type="tel">
          <p v-if="form.error" class="signup-field-error" role="alert">{{ form.error }}</p>
          <button class="vmt-primary-button btn mt-3" type="submit" :disabled="form.isSubmitting">Request reset</button>
        </form>
        <div v-else>
          <p v-if="form.shownCode" role="status">Your reset code: <strong>{{ form.shownCode }}</strong></p>
          <form v-if="!form.success" @submit.prevent="submit" novalidate>
            <label class="form-label" for="reset-code">Reset code</label>
            <input id="reset-code" v-model="form.code" class="form-control mb-3">
            <label class="form-label" for="reset-password">New password</label>
            <input id="reset-password" v-model="form.password" type="password" class="form-control">
            <p v-if="form.error" class="signup-field-error" role="alert">{{ form.error }}</p>
            <button class="vmt-primary-button btn mt-3" type="submit" :disabled="form.isSubmitting">Change password</button>
          </form>
          <p v-else role="status">{{ form.success }}</p>
        </div>
      </div>
    </section>
  `,
};
