'use strict';

class Project {
  #text;
  #tags;

  constructor(title, description, tags) {
    if (!title.trim()) throw new TypeError('프로젝트 제목이 필요합니다.');
    this.#text = (title + ' ' + description).normalize('NFC').toLowerCase();
    this.#tags = [...new Set(tags.map(tag => tag.trim()).filter(Boolean))];
  }

  get tags() {
    return [...this.#tags];
  }

  matches(query, tag) {
    return this.#text.includes(query) && (!tag || this.#tags.includes(tag));
  }
}

class ProjectCatalog {
  #projects;
  #tags;
  #query = '';
  #tag = '';

  constructor(projects) {
    this.#projects = [...projects];
    this.#tags = [...new Set(this.#projects.flatMap(project => project.tags))].sort((a, b) => a.localeCompare(b));
  }

  get tags() {
    return [...this.#tags];
  }

  setFilters(query, tag) {
    if (tag && !this.#tags.includes(tag)) return false;
    this.#query = query.trim().normalize('NFC').toLowerCase();
    this.#tag = tag;
    return true;
  }

  matchingProjects() {
    return this.#projects.filter(project => project.matches(this.#query, this.#tag));
  }
}

class ProjectCatalogView {
  #catalog;
  #cards = new Map();
  #result;

  constructor(section) {
    for (const card of section.querySelectorAll('.project-card')) {
      const tags = [...card.querySelectorAll('.project-tags li')].map(item => item.textContent);
      const description = [...card.querySelectorAll('p')].map(item => item.textContent).join(' ');
      const project = new Project(card.querySelector('h3').textContent, description, tags);
      this.#cards.set(project, card);
    }
    this.#catalog = new ProjectCatalog(this.#cards.keys());
    this.#result = section.querySelector('#project-result');
    const form = section.querySelector('.project-filters');
    const query = form.elements.namedItem('query');
    const tag = form.elements.namedItem('tag');
    for (const value of this.#catalog.tags) tag.add(new Option(value, value));

    const apply = () => {
      if (this.#catalog.setFilters(query.value, tag.value)) this.render();
    };
    query.addEventListener('input', apply);
    tag.addEventListener('change', apply);
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('reset', event => {
      event.preventDefault();
      query.value = '';
      tag.value = '';
      apply();
    });
    form.hidden = false;
    this.#result.hidden = false;
    this.render();
  }

  render() {
    const visible = new Set(this.#catalog.matchingProjects());
    for (const [project, card] of this.#cards) card.hidden = !visible.has(project);
    this.#result.textContent = visible.size
      ? `프로젝트 ${visible.size}개`
      : '조건에 맞는 프로젝트가 없습니다.';
  }
}

if (typeof module !== 'undefined') module.exports = { Project, ProjectCatalog };
if (typeof document !== 'undefined') new ProjectCatalogView(document.querySelector('#work'));
