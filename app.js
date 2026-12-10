import LandingPageComponent from './components/landing-page-component.js';
import AboutPageComponent from './components/about-page-component.js';
import NavbarComponent from './components/navbar-component.js';
import CollectionPageComponent from './components/collection-page-component.js';
import ItemDetailPageComponent from './components/item-detail-page-component.js';
import MaintenancePageComponent from './components/maintenance-page-component.js';
import SignupPageComponent from './components/signup-page-component.js';
import { getItems } from './data.js';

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
