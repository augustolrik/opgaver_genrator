(() => {
  const tabs = document.querySelector('#grade-tabs');
  const topics = document.querySelector('#topics');
  const search = document.querySelector('#search');
  const title = document.querySelector('#grade-title');
  const count = document.querySelector('#result-count');
  const gradeNote = document.querySelector('#grade-note');
  const glyphs = ['+', '½', '△', '×', '∠', '÷', '%', '≋'];
  let grades = [];
  let selected = 4;
  const el = (tag, cls, value) => { const node = document.createElement(tag); if (cls) node.className = cls; if (value !== undefined) node.textContent = value; return node; };
  function drawTabs() {
    tabs.replaceChildren(...grades.map(({grade}) => {
      const button = el('button', '', `${grade}. klasse`);
      button.type = 'button'; button.setAttribute('aria-pressed', String(grade === selected));
      button.addEventListener('click', () => { selected = grade; search.value = ''; drawTabs(); drawTopics(); });
      return button;
    }));
  }
  function drawTopics() {
    const grade = grades.find(item => item.grade === selected);
    if (!grade) return;
    const term = search.value.trim().toLocaleLowerCase('da');
    const filtered = grade.topics.map(topic => ({...topic, skills: topic.name.toLocaleLowerCase('da').includes(term) ? topic.skills : topic.skills.filter(skill => skill.toLocaleLowerCase('da').includes(term))})).filter(topic => topic.skills.length);
    title.textContent = `${grade.grade}. klasse`;
    gradeNote.hidden = grade.grade < 6;
    gradeNote.textContent = grade.grade >= 6 ? 'Færdighederne er vejledende eksempler og er ikke en fuldstændig oversigt over alle opgavetyper.' : '';
    const total = filtered.reduce((sum, topic) => sum + topic.skills.length, 0);
    count.textContent = `${filtered.length} emner · ${total} færdigheder${term ? ' matcher søgningen' : ''}`;
    topics.replaceChildren();
    if (!filtered.length) { topics.append(el('p', 'empty', 'Ingen færdigheder matcher din søgning. Prøv et andet ord.')); return; }
    filtered.forEach((topic, index) => {
      const card = el('details', 'topic'); if (term) card.open = true;
      const summary = el('summary'); const icon = el('span', 'topic-icon', glyphs[index % glyphs.length]); icon.setAttribute('aria-hidden', 'true');
      const label = el('span', 'topic-label'); label.append(el('strong', '', topic.name), el('small', '', `${topic.skills.length} ${topic.skills.length === 1 ? 'færdighed' : 'færdigheder'}`));
      const chevron = el('span', 'chevron', '+'); chevron.setAttribute('aria-hidden', 'true'); summary.append(icon, label, chevron);
      const list = el('ul', 'skills'); topic.skills.forEach(skill => list.append(el('li', '', skill))); card.append(summary, list); topics.append(card);
    });
  }
  search.addEventListener('input', drawTopics);
  fetch('data.json').then(response => { if (!response.ok) throw new Error('Data kunne ikke indlæses'); return response.json(); }).then(data => {
    grades = data.grades; if (!grades.some(item => item.grade === selected)) selected = grades[0]?.grade; drawTabs(); drawTopics();
  }).catch(() => { title.textContent = 'Færdighederne kunne ikke indlæses'; count.textContent = ''; topics.replaceChildren(el('p', 'empty', 'Prøv at genindlæse siden.')); });
})();
