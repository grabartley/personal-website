import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { Window } from 'happy-dom';

export const renderPage = async (Component, options) => (await AstroContainer.create()).renderToString(Component, options);

export async function render(Component, options) {
  const { document } = new Window();
  document.body.innerHTML = await renderPage(Component, options);
  return document.body;
}
