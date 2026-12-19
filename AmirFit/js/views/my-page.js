export function renderMyPage({ viewOutlet, setAppbar }) {
  setAppbar({ title: 'صفحه من' });
  viewOutlet.innerHTML = '<div class="pad">سلام</div>';
}
