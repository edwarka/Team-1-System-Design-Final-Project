export default {
  name: 'landing-page-component',
  template: /* html */ `
    <section class="container py-4">
      <div class="signup-card">
        <h1 class="h2 mb-2">Vehicle Maintenance Tracker</h1>
        <p class="mb-3">
          Get a clear view of your car's upcoming maintenance and keep track of completed work.
        </p>
        <p class="signup-notice mb-4">
          This is a simulated demo. Use fictional information and never enter a real password.
        </p>
        <router-link class="vmt-primary-button btn" to="/sign-up">Create an account</router-link>
        <router-link class="vmt-secondary-button btn ms-2" to="/sign-in">Sign in</router-link>
      </div>
    </section>
  `,
};
