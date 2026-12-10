import { getOwnedCar, getUpcomingMaintenance } from '../data.js';

const NO_SCHEDULE_MESSAGE = "We don't have a schedule for this car yet. Check your owner's manual or ask a mechanic.";
const EMPTY_MESSAGE = 'There are no upcoming maintenance items for this vehicle right now. Your maintenance schedule will appear here when upcoming services are available.';

export default {
  name: 'maintenance-page-component',
  setup() {
    const maintenanceStore = Vue.reactive({
      items: [],
      isLoading: true,
      error: '',
      currentMileage: null,
    });

    getOwnedCar()
      .then((car) => {
        if (!car) {
          maintenanceStore.error = 'Please sign in and save a car.';
          maintenanceStore.isLoading = false;
          return;
        }
        maintenanceStore.currentMileage = car.mileage;
        return getUpcomingMaintenance(car.id);
      })
      .then((response) => {
        if (response) maintenanceStore.items = response.data.items;
      })
      .catch((error) => {
        maintenanceStore.error = error.code === 'CAR_NOT_FOUND'
          ? NO_SCHEDULE_MESSAGE
          : error.message;
      })
      .finally(() => {
        maintenanceStore.isLoading = false;
      });

    return {
      maintenanceStore,
      emptyMessage: EMPTY_MESSAGE,
      hasDueMileage(mileage) {
        return Number.isFinite(mileage);
      },
      hasVerifiedDueDate(value) {
        if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
          return false;
        }
        const date = new Date(`${value}T00:00:00.000Z`);
        return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
      },
      formatMileage(mileage) {
        return new Intl.NumberFormat('en-US').format(mileage);
      },
      cardStatus(item) {
        if (maintenanceStore.currentMileage === null) return 'Scheduled';
        if (maintenanceStore.currentMileage >= item.due_mileage) return 'Overdue';
        if (item.due_mileage - maintenanceStore.currentMileage <= 500) return 'Due soon';
        return 'Scheduled';
      },
    };
  },
  template: /* html */ `
    <section class="container py-4 maintenance-page">
      <h1 class="h2 mb-2">Upcoming maintenance</h1>
      <p class="mb-4">Sample vehicle schedule</p>

      <p v-if="maintenanceStore.isLoading" class="alert alert-secondary" role="status">
        Loading...
      </p>

      <p v-else-if="maintenanceStore.error" class="alert alert-danger" role="alert">
        {{ maintenanceStore.error }}
      </p>

      <div v-else-if="maintenanceStore.items.length === 0" class="maintenance-empty" role="status">
        <h2 class="h4">No upcoming maintenance</h2>
        <p class="mb-0">{{ emptyMessage }}</p>
      </div>

      <div v-else class="maintenance-list">
        <article
          v-for="item in maintenanceStore.items"
          :key="item.maintenance_id"
          class="maintenance-card">
          <h2 class="h5 mb-2">
            <router-link :to="'/maintenance/' + item.maintenance_id">{{ item.service_name }}</router-link>
          </h2>
          <p class="maintenance-status mb-2">
            {{ cardStatus(item) }}
          </p>
          <p v-if="hasVerifiedDueDate(item.due_date)" class="mb-1">Due on {{ item.due_date }}</p>
          <p v-if="hasDueMileage(item.due_mileage)" class="mb-0">
            Due at {{ formatMileage(item.due_mileage) }} miles
          </p>
        </article>
      </div>
    </section>
  `,
};
