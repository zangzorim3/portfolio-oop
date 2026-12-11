'use strict';

const assert = require('node:assert/strict');
const { Project, ProjectCatalog } = require('./project-catalog.js');

const map = new Project('HUFSMAP', '캠퍼스 지도', ['Leaflet', 'Leaflet', ' ']);
const pass = new Project('HUFSPASS', '교환학생 지원 조건', ['React']);
const catalog = new ProjectCatalog([map, pass]);

catalog.setFilters('  hufs  ', 'React');
assert.deepEqual(catalog.matchingProjects(), [pass]);
console.log('PASS 검색과 태그를 함께 적용하면 HUFSPASS만 표시');

assert.equal(catalog.setFilters('', 'UNKNOWN'), false);
assert.deepEqual(catalog.matchingProjects(), [pass]);
console.log('PASS 잘못된 태그가 기존 검색 상태를 변경하지 않음');

catalog.setFilters('없는 검색어', '');
assert.deepEqual(catalog.matchingProjects(), []);
catalog.setFilters('', '');
assert.deepEqual(catalog.matchingProjects(), [map, pass]);
console.log('PASS 결과 없음 처리 후 초기화하면 원래 순서로 복구');

assert.deepEqual(map.tags, ['Leaflet']);
const tags = catalog.tags;
tags.push('UNKNOWN');
assert.equal(catalog.setFilters('', 'UNKNOWN'), false);
assert.throws(() => new Project(' ', '설명', []), TypeError);
console.log('PASS 태그 중복 제거, 외부 변경 차단, 빈 제목 검증');
