const content = {
  en: {
    title: 'Little Kings International · Director preview',
    skip: 'Skip to content',
    preview: 'Director preview',
    previewLink: 'Review notes',
    navigation: 'Main navigation',
    nav: ['Schedule', 'Match Days', 'Train With Us', 'Coaches'],
    ask: 'Enquire',
    location: 'Kanagawa, Japan · Table tennis',
    headline: ['Train with', 'Little Kings.'],
    hero: 'Six evenings a week in Kanagawa. Our coaches arrange club training matches every Thursday and Sunday—the starting point for joint training with visiting players and teams.',
    heroButtons: ['See our weekly schedule', 'Explore joint training'],
    visualLabel: '01 / The training table',
    facts: [
      ['Practice days', 'Sunday–Thursday & Saturday'],
      ['Evening practice', '18:30–21:30 · Japan time'],
      ['Match days', 'Thursday & Sunday']
    ],
    eligibility: [
      ['Who can join', 'Players of all ages'],
      ['Playing level', 'Competing in a local league or tournament'],
      ['Junior visitors', 'A parent or guardian may be needed depending on age']
    ],
    events: ['01 / Current club schedule', 'When and where we train', 'Regular Little Kings practice runs Sunday through Thursday and on Saturdays, 18:30–21:30 Japan time.'],
    schedule: [
      ['Weekly practice', 'Sunday–Thursday & Saturday', '18:30–21:30 JST'],
      ['Ebina venue', 'Ebina Junior High School', 'Ebina, Kanagawa · 海老名中学校'],
      ['Atsugi venue', 'Mutsuai Higashi Junior High School', 'Atsugi, Kanagawa · 睦合東中学校']
    ],
    venueNote: 'These are our regular club venues. Confirm the venue and your participation with Little Kings before visiting.',
    method: ['02 / Current club training', 'Thursday & Sunday match days', 'These are Little Kings’ internal training matches. Coaches assign the pairings across junior and adult players at different levels.'],
    steps: [
      ['Coach-assigned matches', 'Coaches choose the matchups based on what players need to work on.'],
      ['Juniors and adults across levels', 'Players get experience against opponents from different age groups and levels.'],
      ['Doubles and team matches when needed', 'Coaches may add either format to prepare for an upcoming tournament or meet a specific training objective.']
    ],
    offers: ['03 / International visits', 'Start with joint training', 'Individuals and teams can enquire about arranged joint training on a Thursday or Sunday. Visits are by arrangement with the club.'],
    programs: [
      ['Joint training for individuals', 'Join a Thursday or Sunday match day by arrangement. Tell us where you compete and what you’d like to work on.', 'Enquire as a player', 'Thursday or Sunday'],
      ['Joint training for teams', 'Bring your squad on a Thursday or Sunday. Share your group size and playing levels so the coaches can plan suitable matchups and formats.', 'Plan a team visit', 'Thursday or Sunday'],
      ['1-on-1 coaching clinic', 'A follow-on option, subject to coach availability. Tell us if you’d like to work on serve and receive, your first attack, footwork, or match tactics.', 'Ask about a clinic', 'Follow-on · Subject to availability']
    ],
    offerNote: 'Visitor capacity, fees, and language support are to be confirmed. Clinic dates and coaching assignments depend on availability.',
    coaches: ['04 / People', 'Meet the coaches', 'Meet three coaches from the Little Kings training programme. International clinic assignments are to be confirmed.'],
    people: [
      ['Muneaki Mitamura', '三田村 宗明', 'Little Kings club representative. Represented Japan at the 1999 and 2001 World Championships.'],
      ['Ryu Hiruta', '蛭田 龍', 'Japan Girls’ Hopes national team coach. All Japan Cadet doubles champion, with playing experience in Spain and Germany.'],
      ['Yuka Aoki', '青木 優佳', 'Japan Girls’ Hopes national team coach. Developed through Little Kings and went on to compete for Chugoku Electric Power and Nippon Paint Group.']
    ],
    players: ['Our players', 'Juniors and adults across playing levels train together on match days. Player profiles and photos are planned once approved for public use.'],
    results: ['05 / Results & learning', 'Match-day insights', 'The club records internal training matches. Approved club-level summaries can show match volume and close-match rates without identifying individual players.'],
    trophies: ['Achievements', 'Coach milestones are shown above. Verified team and player results can be added with the event, year, division, and finish once approved for publication.'],
    contact: ['06 / Get in touch', 'Plan a visit.', 'For joint training, tell us which Thursday or Sunday you’re interested in, your competitive level, and what you’d like to work on. Team organizers can include squad size and levels.'],
    channels: [['International email', 'Address to confirm'], ['Little Kings International on Instagram', 'Handle to confirm']],
    contactNote: 'This is a demo. It does not send messages or save your entries.',
    form: {
      title: 'Try the enquiry draft', program: 'Training interest', date: 'Preferred date or travel window (optional)', dateHint: 'e.g. a Sunday in April',
      group: 'Number of players (optional)', groupHint: 'e.g. 6', generate: 'Preview message', copy: 'Copy draft', draft: 'Message draft',
      copied: 'Draft copied.', manual: 'Select and copy the draft manually.',
      message: (program, when, group) => [
        'Hello Little Kings International,', '', `I’d like to enquire about ${program}.`,
        when ? `Preferred dates: ${when}` : null, group ? `Number of players: ${group}` : null,
        'Playing level or recent competition: [add details]', 'What I’d like to work on: [add goals]',
        '', 'Could you share availability, fees, and any participation requirements?', 'Thank you!'
      ]
    },
    director: {
      title: 'Director review · What needs a decision?',
      intro: 'The prototype reflects the proposed visitor policy: any age, active competition in a local league or tournament, and junior accompaniment based on age.',
      items: [
        'Confirm the age criteria for when juniors need an accompanying adult.',
        'Confirm the first Thursday/Sunday dates and venues for visitors, group size, fees, language support, and availability for follow-on clinics.',
        'Approve the photos, public profiles, results, and the first club-level statistics.',
        'Confirm the international email, Instagram handle, and who will respond to enquiries.'
      ]
    },
    footer: 'Kanagawa, Japan · Concept for director review'
  },
  ja: {
    title: 'リトルキングス国際交流・代表者向けプレビュー',
    skip: '本文へ移動',
    preview: '代表者向けプレビュー',
    previewLink: '確認事項',
    navigation: 'メインナビゲーション',
    nav: ['日程', '練習試合', '参加方法', 'コーチ'],
    ask: 'お問い合わせ',
    location: '日本・神奈川の卓球クラブ',
    headline: ['リトルキングスで', '一緒に練習しよう。'],
    hero: '神奈川で週6日の夜間練習。毎週木曜・日曜は、コーチが対戦を組むクラブ内練習試合の日です。まずはこの2日を中心に、個人・チームとの合同練習を調整します。',
    heroButtons: ['週間スケジュールを見る', '合同練習について'],
    visualLabel: '01 / 練習の舞台',
    facts: [
      ['活動日', '日曜日〜木曜日、土曜日'],
      ['活動時間', '18:30〜21:30（日本時間）'],
      ['練習試合', '毎週木曜日・日曜日']
    ],
    eligibility: [
      ['対象年齢', '年齢制限なし'],
      ['競技レベル', '地域のリーグ戦や大会に出場している選手'],
      ['ジュニアの参加', '年齢によって保護者などの同伴が必要な場合があります']
    ],
    events: ['01 / 現在のクラブ活動', '活動日・時間・会場', '通常の練習は日曜日から木曜日までと土曜日、18時30分から21時30分（日本時間）に行っています。'],
    schedule: [
      ['通常の練習', '日曜日〜木曜日、土曜日', '18:30〜21:30（日本時間）'],
      ['海老名の会場', '海老名中学校', '神奈川県海老名市'],
      ['厚木の会場', '睦合東中学校', '神奈川県厚木市']
    ],
    venueNote: '上記はクラブの通常の練習会場です。訪問前に、当日の会場と参加可否をクラブにご確認ください。',
    method: ['02 / 現在の練習内容', '木曜・日曜の練習試合', '毎週木曜と日曜はリトルキングスのクラブ内練習試合。ジュニアから一般まで、さまざまなレベルの選手の対戦をコーチが組みます。'],
    steps: [
      ['コーチが対戦を組む', '選手ごとの課題や練習の狙いに合わせて対戦相手を決めます。'],
      ['世代やレベルを越えて対戦', 'ジュニアから一般まで、普段とは異なる相手との試合を経験できます。'],
      ['必要に応じてダブルスや団体戦', '大会に向けた準備やコーチの練習目標に合わせ、ダブルスや団体戦を取り入れる場合があります。']
    ],
    offers: ['03 / 国際交流', 'まずは合同練習から', '個人・チームとも、木曜または日曜の合同練習についてご相談いただけます。参加はクラブとの事前調整が必要です。'],
    programs: [
      ['個人で合同練習に参加', '事前に調整のうえ、木曜または日曜の練習試合に参加します。普段出場する大会や、取り組みたい課題をお知らせください。', '個人参加について相談', '木曜または日曜'],
      ['チームで合同練習に参加', '木曜または日曜にチームで参加できます。人数と競技レベルをお知らせいただければ、コーチが対戦や試合形式を検討します。', 'チーム訪問について相談', '木曜または日曜'],
      ['マンツーマン指導', '合同練習に続く選択肢として、コーチの空き状況に応じて調整します。サーブ・レシーブ、先手の攻撃、フットワーク、戦術などの課題をご相談ください。', '個人レッスンについて相談', '今後の選択肢・空き状況による']
    ],
    offerNote: '受け入れ人数、料金、対応言語は確認中です。個人レッスンの日時・担当はコーチの空き状況により調整します。',
    coaches: ['04 / チーム紹介', 'コーチ紹介', 'リトルキングスの練習を支えるコーチを3名紹介します。国際交流向け個人レッスンの担当は未定です。'],
    people: [
      ['三田村 宗明', 'Muneaki Mitamura', 'リトルキングス代表。1999年、2001年の世界卓球選手権に日本代表として出場。'],
      ['蛭田 龍', 'Ryu Hiruta', '女子ホープス日本代表コーチ。全日本カデットのダブルス優勝。スペイン、ドイツでのプレー経験があります。'],
      ['青木 優佳', 'Yuka Aoki', '女子ホープス日本代表コーチ。リトルキングス出身で、中国電力、日本ペイントグループでプレー。']
    ],
    players: ['選手紹介', '練習試合では、さまざまなレベルのジュニアと一般の選手が一緒に練習します。選手プロフィールや写真は掲載許可を得たものから紹介する予定です。'],
    results: ['05 / 実績と練習分析', '練習試合の記録', 'クラブ内の練習試合を記録しています。公開用の集計は、個人を特定できないクラブ全体の試合数や接戦率などを、確認のうえ掲載する予定です。'],
    trophies: ['大会実績', 'コーチの主な実績は上の紹介をご覧ください。チーム・選手の実績は、掲載許可を得たものから大会名、年度、種目、成績とともに紹介する予定です。'],
    contact: ['06 / お問い合わせ', '訪問のご相談はこちら', '合同練習を希望する木曜または日曜の日程、競技レベル、取り組みたい課題をお知らせください。チームの場合は人数とレベルもお知らせください。'],
    channels: [['国際交流窓口メール', 'アドレス確認中'], ['Instagram（国際交流用）', 'アカウント名確認中']],
    contactNote: '試作版です。メッセージの送信や入力内容の保存は行いません。',
    form: {
      title: '問い合わせ文を試す', program: '希望する練習', date: '希望日・滞在時期（任意）', dateHint: '例：4月の日曜日',
      group: '参加人数（任意）', groupHint: '例：6', generate: '下書きを表示', copy: '下書きをコピー', draft: '問い合わせの下書き',
      copied: '下書きをコピーしました。', manual: '下書きを選択してコピーしてください。',
      message: (program, when, group) => [
        'リトルキングス国際交流ご担当者様', '', `「${program}」についてお伺いします。`,
        when ? `希望時期：${when}` : null, group ? `参加人数：${group}人` : null,
        '競技レベルや最近出場した大会：［記入してください］', '練習したい内容：［記入してください］',
        '', '参加可能な日程、料金、参加条件を教えていただけますか。', 'よろしくお願いいたします。'
      ]
    },
    director: {
      title: '代表者向け · 公開前の確認事項',
      intro: '対象は年齢を問わず、地域のリーグ戦や大会に出場している選手とし、ジュニアの同伴は年齢によって判断する想定です。',
      items: [
        'ジュニアの同伴が必要となる年齢の基準を決める。',
        '木曜・日曜の初回受け入れ日と会場、人数、料金、対応言語、個人レッスンの空き状況を確認する。',
        '掲載する写真、プロフィール、実績、クラブ全体の集計を確認する。',
        '国際交流用のメールアドレス、Instagramのアカウント名、問い合わせ担当者を確認する。'
      ]
    },
    footer: '日本・神奈川 · 代表者確認用のコンセプト'
  }
};

const programIds = ['individual', 'team', 'clinic'];
const navIds = ['schedule', 'match-days', 'training', 'coaches'];
const site = document.querySelector('#site');

function intro([number, title, description]) {
  return `<div class="section-intro"><p class="eyebrow">${number}</p><h2>${title}</h2><p>${description}</p></div>`;
}

function brand() {
  return '<a class="brand" href="#top"><img src="crest.jpg" alt="" width="41" height="41"><span>Little Kings<small>International</small></span></a>';
}

function enquiryForm(forms, programs) {
  return `<div class="card">
    <h3>${forms.title}</h3>
    <form id="enquiry-form">
      <label>${forms.program}<select name="program">${programs.map(([name], index) => `<option value="${programIds[index]}">${name}</option>`).join('')}</select></label>
      <label>${forms.date}<input name="dates" maxlength="80" placeholder="${forms.dateHint}"></label>
      <label>${forms.group}<input name="group" type="number" min="1" max="999" placeholder="${forms.groupHint}"></label>
      <div class="form-actions"><button class="button" type="submit">${forms.generate}</button><button class="button button-secondary" id="copy-draft" type="button" hidden>${forms.copy}</button></div>
      <label id="draft-label" hidden>${forms.draft}<textarea id="draft-message" readonly></textarea></label>
      <p class="form-status" id="form-status" role="status"></p>
    </form>
  </div>`;
}

function render(language) {
  const text = content[language];
  const otherLanguage = language === 'en' ? 'ja' : 'en';
  document.documentElement.lang = language;
  document.title = text.title;
  site.innerHTML = `
    <a class="skip" href="#main">${text.skip}</a>
    <div class="preview" id="top"><div class="wrap"><b>${text.preview}</b><a href="#director">${text.previewLink} ↓</a></div></div>
    <header class="header"><div class="wrap">
      ${brand()}
      <nav class="nav" aria-label="${text.navigation}">${text.nav.map((label, index) => `<a href="#${navIds[index]}">${label}</a>`).join('')}</nav>
      <div class="header-actions"><a href="#contact">${text.ask} ↗</a><button id="language" class="language" type="button" lang="${otherLanguage}">${language === 'en' ? '日本語' : 'English'}</button></div>
    </div></header>
    <main id="main">
      <section class="hero"><div class="wrap hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">${text.location}</p>
          <h1>${text.headline[0]}<em>${text.headline[1]}</em></h1>
          <p>${text.hero}</p>
          <div class="buttons"><a class="button" href="#schedule">${text.heroButtons[0]} ↓</a><a class="button button-secondary" href="#training">${text.heroButtons[1]} ↓</a></div>
        </div>
        <figure class="hero-visual"><img src="table.svg" width="840" height="690" alt=""><figcaption>${text.visualLabel}</figcaption></figure>
      </div></section>
      <div class="facts"><div class="wrap facts-grid">${text.facts.map(([label, value]) => `<div><b>${label}</b><span>${value}</span></div>`).join('')}</div></div>
      <section class="section" id="schedule"><div class="wrap">
        ${intro(text.events)}
        <div class="schedule-grid">${text.schedule.map(([state, name, detail]) => `<article class="card"><span class="badge">${state}</span><h3>${name}</h3><p>${detail}</p></article>`).join('')}</div>
        <p class="note">${text.venueNote}</p>
      </div></section>
      <section class="section method" id="match-days"><div class="wrap split">
        ${intro(text.method)}
        <ol class="steps">${text.steps.map(([name, detail], index) => `<li><span class="number" aria-hidden="true">0${index + 1}</span><div><b>${name}</b><p>${detail}</p></div></li>`).join('')}</ol>
      </div></section>
      <section class="section" id="training"><div class="wrap">
        ${intro(text.offers)}
        <dl class="eligibility">${text.eligibility.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
        <div class="program-grid">${text.programs.map(([name, description, action, timing], index) => `<article class="card program"><span class="badge">${timing}</span><h3>${name}</h3><p>${description}</p><a href="#contact" data-program="${programIds[index]}">${action} ↗</a></article>`).join('')}</div>
        <p class="note">${text.offerNote}</p>
      </div></section>
      <section class="section" id="coaches"><div class="wrap">
        ${intro(text.coaches)}
        <div class="team-grid">${text.people.map(([name, secondName, bio]) => `<article class="card"><h3>${name}</h3><span class="name-ja" lang="${otherLanguage}">${secondName}</span><p>${bio}</p></article>`).join('')}</div>
        <div class="players"><h3>${text.players[0]}</h3><p>${text.players[1]}</p></div>
      </div></section>
      <section class="section insights" id="results"><div class="wrap split">
        <div><p class="eyebrow">${text.results[0]}</p><h2>${text.results[1]}</h2><p class="intro">${text.results[2]}</p></div>
        <div class="card achievement"><h3>${text.trophies[0]}</h3><p>${text.trophies[1]}</p></div>
      </div></section>
      <section class="section contact" id="contact"><div class="wrap split">
        <div>${intro(text.contact)}<dl class="channels">${text.channels.map(([name, state]) => `<div><dt>${name}</dt><dd>${state}</dd></div>`).join('')}</dl><p class="note">${text.contactNote}</p></div>
        ${enquiryForm(text.form, text.programs)}
      </div></section>
      <section class="director" id="director"><div class="wrap"><details><summary>${text.director.title}</summary><p>${text.director.intro}</p><ul>${text.director.items.map(item => `<li>${item}</li>`).join('')}</ul></details></div></section>
    </main>
    <footer class="footer"><div class="wrap">${brand()}<p>${text.footer}</p></div></footer>`;

  const form = document.querySelector('#enquiry-form');
  const draft = document.querySelector('#draft-message');
  const copy = document.querySelector('#copy-draft');
  const status = document.querySelector('#form-status');
  document.querySelector('#language').addEventListener('click', () => {
    const url = new URL(location.href);
    if (otherLanguage === 'ja') url.searchParams.set('lang', 'ja');
    else url.searchParams.delete('lang');
    location.href = url.href;
  });
  document.querySelectorAll('[data-program]').forEach(link => {
    link.addEventListener('click', () => {
      form.elements.program.value = link.dataset.program;
      clearDraft();
    });
  });
  document.querySelector('a[href="#director"]').addEventListener('click', () => {
    document.querySelector('#director details').open = true;
  });
  function clearDraft() {
    document.querySelector('#draft-label').hidden = true;
    copy.hidden = true;
    status.textContent = '';
  }
  form.addEventListener('input', clearDraft);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const program = text.programs[form.elements.program.selectedIndex][0];
    draft.value = text.form.message(program, form.elements.dates.value.trim(), form.elements.group.value).filter(line => line !== null).join('\n');
    document.querySelector('#draft-label').hidden = false;
    copy.hidden = false;
    draft.focus();
    draft.setSelectionRange(0, 0);
    draft.scrollTop = 0;
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      status.textContent = text.form.copied;
    } catch {
      draft.focus();
      draft.select();
      status.textContent = text.form.manual;
    }
  });
}

render(new URLSearchParams(location.search).get('lang') === 'ja' ? 'ja' : 'en');
