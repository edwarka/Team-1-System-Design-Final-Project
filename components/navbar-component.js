import { signOut } from '../data.js';

export default {
  name: 'navbar-component',
  setup() {
    const sessionStore = Vue.inject('sessionStore');
    function handleSignOut() {
      signOut();
      sessionStore.token = null;
      sessionStore.driver_id = null;
      window.location.hash = '#/';
    }
    return { handleSignOut, sessionStore };
  },
  template: /* html */ `
    <nav class="navbar sticky-top bg-white border-bottom px-3">
      <span class="navbar-brand mb-0 h1">Vehicle Maintenance Tracker</span>

      <div class="ms-auto d-flex gap-2">
        <router-link class="btn btn-outline-primary btn-sm" to="/">
          <i class="bi bi-house me-1"></i>Home
        </router-link>
        <router-link class="btn btn-outline-primary btn-sm d-flex align-items-center" to="/car">
          My car
        </router-link>
        <router-link class="btn btn-outline-primary btn-sm" to="/history">History</router-link>
        <router-link class="btn btn-outline-primary btn-sm" to="/car/mileage">Mileage</router-link>
        <router-link class="btn btn-outline-primary btn-sm" to="/reminders">Reminders</router-link>
        <router-link class="btn btn-outline-primary btn-sm" to="/about">
          <i class="bi bi-info-circle me-1"></i>About
        </router-link>
        <button v-if="sessionStore.token" class="vmt-secondary-button btn btn-sm" type="button" @click="handleSignOut">
          Sign out
        </button>
      </div>
    </nav>
  `,
};
