import { renderMyPage } from './views/my-page.js';
defineRoute('/my-page', shellRoute(renderMyPage), {});
