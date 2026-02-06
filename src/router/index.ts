import { createRouter, createWebHashHistory } from 'vue-router';

import AcidValueView from '../views/AcidValueView.vue';
import CatalystSb2Eg3View from '../views/CatalystSb2Eg3View.vue';
import CoalStepView from '../views/CoalStepView.vue';
import CoalSummaryView from '../views/CoalSummaryView.vue';
import DegContentView from '../views/DegContentView.vue';
import HomeView from '../views/HomeView.vue';
import LiquidAlkaliContentView from '../views/LiquidAlkaliContentView.vue';
import PtaContentView from '../views/PtaContentView.vue';
import ProcessWaterEgView from '../views/ProcessWaterEgView.vue';
import SbContentView from '../views/SbContentView.vue';

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/coal', redirect: '/coal/mt' },
    {
      path: '/coal/:step(mt|mad|aad|vad)',
      name: 'coal-step',
      component: CoalStepView
    },
    { path: '/coal/summary', name: 'coal-summary', component: CoalSummaryView },
    { path: '/acid', name: 'acid', component: AcidValueView },
    { path: '/liquid-alkali', name: 'liquid-alkali', component: LiquidAlkaliContentView },
    { path: '/deg', name: 'deg', component: DegContentView },
    { path: '/pta', name: 'pta', component: PtaContentView },
    { path: '/process-water-eg', name: 'process-water-eg', component: ProcessWaterEgView },
    { path: '/catalyst/sb2eg3', name: 'catalyst-sb2eg3', component: CatalystSb2Eg3View },
    { path: '/catalyst/sb-content', name: 'catalyst-sb-content', component: SbContentView },
    { path: '/sb', redirect: '/catalyst/sb2eg3' }
  ]
});
