import LandingPageComponent from './components/landing-page-component.js';
import AboutPageComponent from './components/about-page-component.js';
import NavbarComponent from './components/navbar-component.js';
import CollectionPageComponent from './components/collection-page-component.js';
import ItemDetailPageComponent from './components/item-detail-page-component.js';
import MaintenancePageComponent from './components/maintenance-page-component.js';
import SignupPageComponent from './components/signup-page-component.js';
import SigninPageComponent from './components/signin-page-component.js';
import CarSetupPageComponent from './components/car-setup-page-component.js';
import MaintenanceDetailPageComponent from './components/maintenance-detail-page-component.js';
import MaintenanceCompletePageComponent from './components/maintenance-complete-page-component.js';
import MileagePageComponent from './components/mileage-page-component.js';
import HistoryPageComponent from './components/history-page-component.js';
import ResetPasswordPageComponent from './components/reset-password-page-component.js';
import RemindersPageComponent from './components/reminders-page-component.js';
import { getItems, readSession } from './data.js';

const routes = [
  {
    path: '/',
    component: LandingPageComponent,
  },
  {
    path: '/about',
    component: AboutPageComponent,
  },
  {
    path: '/car',
    component: MaintenancePageComponent,
  },
  {
    path: '/sign-up',
    component: SignupPageComponent,
  },
  {
    path: '/sign-in',
    component: SigninPageComponent,
  },
  {
    path: '/car/setup',
    component: CarSetupPageComponent,
  },
  {
    path: '/maintenance/:taskId',
    component: MaintenanceDetailPageComponent,
    props: true,
  },
  {
    path: '/maintenance/:taskId/complete',
    component: MaintenanceCompletePageComponent,
    props: true,
  },
  {
    path: '/car/mileage',
    component: MileagePageComponent,
  },
  {
    path: '/history',
    component: HistoryPageComponent,
  },
  {
    path: '/reset-password',
    component: ResetPasswordPageComponent,
  },
  {
    path: '/reminders',
    component: RemindersPageComponent,
  },
  {
    path: '/items',
    component: CollectionPageComponent,
  },
  {
    path: '/items/:id',
    component: ItemDetailPageComponent,
  },
];

const router = VueRouter.createRouter({
  history: VueRouter.createWebHashHistory(),
  routes,
});

const app = Vue.createApp({
  setup() {
    const sessionStore = Vue.reactive({
      token: null,
      driver_id: null,
    });
    const session = readSession();
    if (session) {
      sessionStore.token = session.token;
      sessionStore.driver_id = session.driver_id;
    }
    const itemsStore = Vue.reactive({
      items: [],
      isLoading: true,
      error: '',
    });

    getItems()
      .then((items) => {
        itemsStore.items = items;
        itemsStore.error = '';
      })
      .catch(() => {
        itemsStore.error = 'There was a problem loading data.';
        itemsStore.items = [];
      })
      .finally(() => {
        itemsStore.isLoading = false;
      });

    Vue.provide('itemsStore', itemsStore);
    Vue.provide('sessionStore', sessionStore);

    return {};
  },
});

app.component('navbar-component', NavbarComponent);

app.use(router);
app.mount('#app');
