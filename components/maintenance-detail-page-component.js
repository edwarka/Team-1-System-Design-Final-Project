import { getMaintenanceTask } from '../data.js';

export default {
  name: 'maintenance-detail-page-component',
  props: ['taskId'],
  setup(props) {
    const detailStore = Vue.reactive({ task: null, isLoading: true, error: '' });
    getMaintenanceTask(props.taskId)
      .then((task) => { detailStore.task = task; })
      .catch((error) => { detailStore.error = error.message; })
      .finally(() => { detailStore.isLoading = false; });

    return { detailStore, taskId: props.taskId };
  },
  template: /* html */ `
    <section class="container py-4 signup-page">
      <div v-if="detailStore.isLoading" role="status">Loading...</div>
      <div v-else-if="detailStore.error" class="alert alert-danger" role="alert">{{ detailStore.error }}</div>
      <article v-else class="maintenance-card">
        <h1 class="h2 mb-3">{{ detailStore.task.task_name }}</h1>
        <p v-if="detailStore.task.due_mileage">Due at {{ detailStore.task.due_mileage.toLocaleString('en-US') }} miles</p>
        <p>{{ detailStore.task.explanation }}</p>
        <p class="mb-3">General guidance. Check your owner's manual or ask a mechanic.</p>
        <router-link class="vmt-primary-button btn" :to="'/maintenance/' + taskId + '/complete'">Mark as done</router-link>
      </article>
    </section>
  `,
};
