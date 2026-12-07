(() => {
'use strict';
const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
root.classList.add('js');
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const motionButton = $('.motion-toggle');
function syncMotion() {
  root.classList.toggle('motion-paused', paused);
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.setAttribute('aria-label', paused ? 'Retomar animações' : 'Pausar animações');
  motionButton.firstElementChild.innerHTML = paused ? "<svg class=\"atlas-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M7 4l14 8-14 8Z\"/></svg>" : "<svg class=\"atlas-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M8 5v14M16 5v14\"/></svg>";
  if (paused) $$('.reveal').forEach(el => el.classList.add('visible'));
}
syncMotion();
motionButton.addEventListener('click', () => { paused = !paused; syncMotion(); });
reduced.addEventListener('change', event => { paused = event.matches; syncMotion(); });

const menuButton = $('.menu-toggle');
const mobileNav = $('#mobile-nav');
function closeMenu() { mobileNav.hidden = true; menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Abrir menu'); }
menuButton.addEventListener('click', () => { const open = mobileNav.hidden; mobileNav.hidden = !open; menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); });
mobileNav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !mobileNav.hidden) { closeMenu(); menuButton.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('.header') && !mobileNav.hidden) closeMenu(); });

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
}, { threshold: .1, rootMargin: '0px 0px -25px 0px' });
function observeReveals() { $$('.reveal:not(.visible)').forEach(el => observer.observe(el)); }

const scenarios = {
  campanha: {
    title: 'Uma campanha precisa sair do briefing.',
    description: 'Estruture uma campanha de lançamento, revise a proposta e reúna as recomendações em uma entrega.',
    agents: [ ['Marketing e conteúdo', '08_marketing-e-conteudo.png', 'Estrutura a proposta'], ['Revisor crítico', '15_revisor-critico.png', 'Questiona e aperfeiçoa'], ['Consolidador', '18_consolidador.png', 'Reúne a entrega'] ],
    result: 'Neste exemplo, a proposta passa por criação, revisão crítica e consolidação. Marina recebe uma síntese para conferir, ajustar e transformar na versão final da campanha.'
  },
  documento: {
    title: 'Um documento merece uma segunda leitura.',
    description: 'Organize a escrita, questione ambiguidades e consolide uma versão que você possa revisar.',
    agents: [ ['Escrita e documentos', '04_escrita-e-documentos.png', 'Organiza a comunicação'], ['Revisor crítico', '15_revisor-critico.png', 'Identifica ambiguidades'], ['Consolidador', '18_consolidador.png', 'Sintetiza as sugestões'] ],
    result: 'Neste exemplo, a redação é estruturada e recebe uma revisão crítica antes da síntese. A pessoa responsável compara as sugestões com o contexto e decide quais alterações adotar.'
  },
  pesquisa: {
    title: 'Uma boa ideia começa com boas perguntas.',
    description: 'Explore uma questão, identifique lacunas na argumentação e reúna os pontos que merecem investigação.',
    agents: [ ['Pesquisa', '12_pesquisa.png', 'Explora a questão'], ['Revisor crítico', '15_revisor-critico.png', 'Questiona as evidências'], ['Consolidador', '18_consolidador.png', 'Organiza os próximos passos'] ],
    result: 'Neste exemplo, a exploração passa por uma análise crítica e termina em uma síntese de pontos a verificar. As fontes e conclusões precisam ser checadas por quem conduz a pesquisa.'
  }
};
let scenarioKey = 'campanha';
let runId = 0;
const runButton = $('#run-demo');
const flow = $('.agent-flow');
function renderScenario(key) {
  runId++;
  scenarioKey = key;
  const data = scenarios[key];
  $('#task-title').textContent = data.title;
  $('#task-description').textContent = data.description;
  flow.replaceChildren();
  data.agents.forEach(agent => {
    const node = document.createElement('div'); node.className = 'agent-node';
    const img = document.createElement('img'); img.src = 'assets/agents/' + agent[1]; img.alt = ''; img.width = 46; img.height = 46;
    const heading = document.createElement('h4'); heading.textContent = agent[0];
    const description = document.createElement('p'); description.textContent = agent[2];
    node.append(img, heading, description); flow.append(node);
  });
  $$('.scenario').forEach(button => { const active = button.dataset.scenario === key; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
  $('.demo-result').hidden = true;
  $('#demo-status').textContent = 'Pronto para explorar.';
  runButton.disabled = false;
  runButton.lastElementChild.textContent = 'Simular este fluxo';
}
$$('.scenario').forEach(button => button.addEventListener('click', () => renderScenario(button.dataset.scenario)));
runButton.addEventListener('click', async () => {
  const ownRun = ++runId;
  const data = scenarios[scenarioKey];
  const nodes = [...flow.children];
  runButton.disabled = true; runButton.lastElementChild.textContent = 'Simulando…';
  $('.demo-result').hidden = true;
  nodes.forEach(node => node.classList.remove('done', 'running'));
  for (let index = 0; index < nodes.length; index++) {
    if (ownRun !== runId) return;
    nodes[index].classList.add('running');
    $('#demo-status').textContent = 'Simulação: ' + data.agents[index][0] + '.';
    await new Promise(resolve => setTimeout(resolve, paused ? 0 : 950));
    if (ownRun !== runId) return;
    nodes[index].classList.remove('running'); nodes[index].classList.add('done');
  }
  $('#result-text').textContent = data.result;
  $('.demo-result').hidden = false;
  $('#demo-status').textContent = 'Simulação concluída. A revisão é sua.';
  runButton.disabled = false; runButton.lastElementChild.textContent = 'Explorar novamente';
});
renderScenario('campanha');

const personas = {
  marina: { role: 'EXECUÇÃO', question: '“Como transformar este briefing em uma entrega melhor?”', title: 'Do briefing à revisão final.', description: 'Marina organiza agentes, confere fontes e custo, e decide o que levar para a versão final da campanha.', tags: ['Chat corporativo', 'Praça de Agentes', 'Recibo de execução'] },
  rafael: { role: 'ORÇAMENTO', question: '“O consumo da equipe cabe no orçamento deste mês?”', title: 'Antecipe a conversa sobre custos.', description: 'Rafael acompanha o gasto da equipe e a projeção do mês. Um alerta de orçamento ajuda a identificar quando é hora de rever o planejamento.', tags: ['Consumo e custo', 'Projeção do mês', 'Alerta de orçamento'] },
  carla: { role: 'CAPACITAÇÃO', question: '“Quem já usa IA e ainda precisa de orientação?”', title: 'Transforme adoção em desenvolvimento.', description: 'Carla cruza indicadores de uso e treinamento para priorizar capacitação. Usar uma ferramenta é o começo; aprender a usá-la bem é o próximo passo.', tags: ['Adoção em 30 dias', 'Treinamento × uso', 'AI Credits'] }
};
const tabs = $$('[data-persona]');
function selectPersona(button) {
  const data = personas[button.dataset.persona];
  tabs.forEach(tab => { const selected = tab === button; tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1; });
  $('#persona-panel').setAttribute('aria-labelledby', button.id);
  $('#persona-role').textContent = data.role; $('#persona-question').textContent = data.question;
  $('#persona-title').textContent = data.title; $('#persona-description').textContent = data.description;
  const tags = $('#persona-tags'); tags.replaceChildren();
  data.tags.forEach(text => { const tag = document.createElement('span'); tag.textContent = text; tags.append(tag); });
}
tabs.forEach((button,index) => {
  button.addEventListener('click', () => selectPersona(button));
  button.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); selectPersona(tabs[next]); tabs[next].focus(); }
  });
});

const socialIcons = {
  linkedin: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3 9h4v12H3V9Zm6 0h4v1.6c.6-1 1.8-1.9 3.6-1.9 3.2 0 4.4 2 4.4 5.3v7h-4v-6.2c0-1.7-.3-2.9-1.9-2.9S13 13 13 14.7V21H9V9Z"/></svg>',
  github: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.87c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.64.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.81a9.6 9.6 0 0 1 2.5.34c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.77c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>'
};
function profileUrl(value, network) {
  if (!value) return null;
  try { const url = new URL(value); const host = url.hostname.replace(/^www\./, ''); return url.protocol === 'https:' && (network === 'github' ? host === 'github.com' : host === 'linkedin.com' || host.endsWith('.linkedin.com')) ? url.href : null; } catch { return null; }
}
(window.ATLAS_TEAM || []).forEach(person => {
  const article = document.createElement('article'); article.className = 'team-card reveal';
  const portrait = document.createElement('div'); portrait.className = 'portrait';
  const initials = document.createElement('span'); initials.className = 'initials'; initials.textContent = person.initials; initials.setAttribute('aria-hidden','true');
  const caption = document.createElement('span'); caption.className = 'photo-caption'; caption.textContent = 'ESPAÇO PARA FOTO';
  portrait.append(initials,caption);
  if (person.photo && !/^(javascript|data):/i.test(person.photo)) {
    const photo = document.createElement('img'); photo.src = person.photo; photo.alt = 'Foto de ' + person.name; photo.loading = 'lazy'; photo.width = 400; photo.height = 500;
    photo.addEventListener('error', () => photo.remove(), {once:true}); portrait.append(photo);
  } else { portrait.setAttribute('role','img'); portrait.setAttribute('aria-label','Espaço reservado para foto de ' + person.name); }
  const name = document.createElement('h3'); name.textContent = person.name;
  const role = document.createElement('p'); role.className = 'team-role'; role.textContent = person.role;
  const socials = document.createElement('div'); socials.className = 'social-links';
  ['linkedin','github'].forEach(network => {
    const url = profileUrl(person[network], network); const label = network === 'linkedin' ? 'LinkedIn' : 'GitHub';
    const element = document.createElement(url ? 'a' : 'span');
    element.innerHTML = socialIcons[network]; element.append(document.createTextNode(label));
    if (url) { element.href = url; element.target = '_blank'; element.rel = 'noopener noreferrer'; element.setAttribute('aria-label',label + ' de ' + person.name + ' (abre em nova aba)'); }
    else { element.className = 'social-placeholder'; element.title = 'Perfil a adicionar'; element.setAttribute('aria-label', label + ' de ' + person.name + ': perfil a adicionar'); }
    socials.append(element);
  });
  article.append(portrait,name,role,socials); $('#team-grid').append(article);
});
observeReveals();

const statement = $('.statement');
const statementCopy = $('.statement-copy');
const statementWords = [];
function wrapWords(parent) {
  [...parent.childNodes].forEach(node => {
    if (node.nodeType === Node.TEXT_NODE) {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(word => { if (!word.trim()) fragment.append(document.createTextNode(word)); else { const span = document.createElement('span'); span.className = 'statement-word'; span.textContent = word; span.style.background = 'none'; fragment.append(span); statementWords.push(span); } });
      node.replaceWith(fragment);
    } else if (node.nodeType === Node.ELEMENT_NODE) wrapWords(node);
  });
}
wrapWords(statementCopy);
let scrollScheduled = false;
function updateScroll() {
  scrollScheduled = false;
  const maxScroll = root.scrollHeight - window.innerHeight;
  root.style.setProperty('--scroll', String(maxScroll > 0 ? window.scrollY / maxScroll : 0));
  const rect = statement.getBoundingClientRect();
  const progress = Math.max(0, Math.min(1, (window.innerHeight * .8 - rect.top) / (rect.height * .7)));
  statement.style.setProperty('--statement-progress', String(progress));
  statementWords.forEach((word,index) => { word.style.opacity = paused ? '1' : String(Math.max(.22, Math.min(1, (progress * (statementWords.length + 2) - index) * .65))); });
}
window.addEventListener('scroll', () => { if (!scrollScheduled) { scrollScheduled = true; requestAnimationFrame(updateScroll); } }, {passive:true});
window.addEventListener('resize', updateScroll, {passive:true});
motionButton.addEventListener('click', updateScroll);
updateScroll();


const sectionObserver = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) $$('.header>nav:first-of-type a').forEach(link => link.classList.toggle('active',link.getAttribute('href') === '#' + entry.target.id)); }); }, {rootMargin:'-20% 0px -55% 0px'});
$$('section[id]').forEach(section => sectionObserver.observe(section));
})();
