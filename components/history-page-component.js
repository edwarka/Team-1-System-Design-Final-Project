import { getCompletionHistory, getOwnedCar } from '../data.js';

export default {
  name: 'history-page-component',
  setup() {
    const store = Vue.reactive({ items: [], isLoading: true, error: '' });
    getOwnedCar()
      .then((car) => car ? getCompletionHistory(car.id) : [])
      .then((items) => { store.items = items; })
      .catch((error) => { store.error = error.message; })
      .finally(() => { store.isLoading = false; });
    return { store };
  },
  template: /* html */ `
    <section class="container py-4">
      <h1 class="h2 mb-3">Maintenance history</h1>
      <p v-if="store.isLoading" role="status">Loading...</p>
      <p v-else-if="store.error" class="signup-field-error" role="alert">{{ store.error }}</p>
      <p v-else-if="store.items.length === 0">No maintenance recorded yet.</p>
      <div v-else class="maintenance-list">
        <article v-for="item in store.items" :key="item.id" class="maintenance-card">
          <h2 class="h5">{{ item.service_name }}</h2>
          <p class="mb-1">{{ item.completed_date }}</p>
          <p class="mb-0">{{ item.completed_mileage.toLocaleString('en-US') }} miles</p>
        </article>
      </div>
    </section>
  `,
};
