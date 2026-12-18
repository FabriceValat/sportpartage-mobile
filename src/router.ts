import { createRouter, createWebHashHistory } from 'vue-router'

export const router = createRouter({
  // Mode « hash » : fonctionne tel quel dans Android/iOS (fichiers locaux) comme dans le navigateur.
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: () => import('./views/FeedView.vue') },
    { path: '/lieux', component: () => import('./views/SearchView.vue') },
    { path: '/lieu/:id', component: () => import('./views/VenueView.vue') },
    { path: '/post/:id', component: () => import('./views/PostView.vue') },
    { path: '/profil', component: () => import('./views/ProfileView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
